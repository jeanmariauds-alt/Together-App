-- replica minima de la base actual (definiciones copiadas de produccion)
create role anon; create role authenticated; 
create schema auth; create schema private;
grant usage on schema auth, private to authenticated;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true),'')::uuid $$;
grant execute on function auth.uid() to authenticated;
create publication supabase_realtime;
create table public.rooms(id uuid primary key default gen_random_uuid(), code text unique not null, active_session uuid);
create table public.members(room_id uuid references public.rooms on delete cascade, slot smallint check (slot in (1,2)), user_id uuid, name text not null, tz text not null default 'UTC', primary key(room_id,slot), unique(room_id,user_id));
create table private.recovery(room_id uuid, slot smallint, code text not null unique, primary key(room_id,slot), foreign key(room_id,slot) references public.members on delete cascade);
create table private.attempts(user_id uuid not null, at timestamptz not null default now());
create function private.clean_name(p text) returns text language sql immutable set search_path to '' as $$ select left(btrim(regexp_replace(coalesce(p, ''), '[[:cntrl:]]', '', 'g')), 24) $$;
create function private.random_code(p_len int) returns text language sql set search_path to '' as $$ select upper(left(replace(gen_random_uuid()::text,'-',''),p_len)) $$;
create function private.is_member(p_room uuid) returns boolean language sql stable security definer set search_path to '' as $$ select exists (select 1 from public.members where room_id = p_room and user_id = auth.uid()) $$;
create function private.my_slot(p_room uuid) returns smallint language sql stable security definer set search_path to '' as $$ select slot from public.members where room_id = p_room and user_id = auth.uid() $$;
create function private.require_slot(p_room uuid) returns smallint language plpgsql stable security definer set search_path to '' as $$
declare s smallint := private.my_slot(p_room); begin if s is null then raise exception 'not_member' using errcode = '42501'; end if; return s; end $$;
create function private.new_recovery(p_room uuid, p_slot smallint) returns text language sql security definer set search_path to '' as $$
  insert into private.recovery(room_id, slot, code) values (p_room, p_slot, private.random_code(16)) on conflict (room_id, slot) do update set code = excluded.code returning code $$;
create function private.too_many() returns boolean language plpgsql security definer set search_path to '' as $$
begin
  delete from private.attempts where at < now() - interval '1 hour';
  insert into private.attempts(user_id) values (auth.uid());
  return (select count(*) from private.attempts where user_id = auth.uid() and at > now() - interval '10 minutes') > 15;
end $$;
create function public.create_room(p_name text, p_tz text) returns jsonb language plpgsql security definer set search_path to '' as $$
declare r public.rooms; n text := private.clean_name(p_name);
begin
  insert into public.rooms(code) values (private.random_code(8)) returning * into r;
  insert into public.members(room_id, slot, user_id, name, tz) values (r.id, 1, auth.uid(), n, left(coalesce(p_tz, 'UTC'), 64));
  perform private.new_recovery(r.id, 1::smallint);
  return jsonb_build_object('room_id', r.id);
end $$;
create function public.join_room(p_code text, p_name text, p_tz text) returns jsonb language plpgsql security definer set search_path to '' as $$
declare r public.rooms; n text := private.clean_name(p_name); s smallint;
begin
  if auth.uid() is null then return jsonb_build_object('error', 'no_auth'); end if;
  if private.too_many() then return jsonb_build_object('error', 'too_many_attempts'); end if;
  select * into r from public.rooms where code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')) for update;
  if r.id is null then return jsonb_build_object('error', 'not_found'); end if;
  if private.my_slot(r.id) is not null then return jsonb_build_object('room_id', r.id); end if;
  select g.slot into s from (values (1::smallint), (2::smallint)) as g(slot)
    where not exists (select 1 from public.members m where m.room_id = r.id and m.slot = g.slot and m.user_id is not null) order by g.slot limit 1;
  if s is null then return jsonb_build_object('error', 'room_full'); end if;
  if n = '' then return jsonb_build_object('error', 'bad_name'); end if;
  insert into public.members(room_id, slot, user_id, name, tz) values (r.id, s, auth.uid(), n, left(coalesce(p_tz, 'UTC'), 64))
  on conflict (room_id, slot) do update set user_id = excluded.user_id, name = excluded.name, tz = excluded.tz;
  perform private.new_recovery(r.id, s);
  return jsonb_build_object('room_id', r.id);
end $$;
create function public.my_recovery_code(p_room uuid) returns text language sql stable security definer set search_path to '' as $$
  select code from private.recovery where room_id = p_room and slot = private.my_slot(p_room) $$;
create function public.reclaim_seat(p_recovery text, p_tz text) returns jsonb language plpgsql security definer set search_path to '' as $$
declare k private.recovery;
begin
  if private.too_many() then return jsonb_build_object('error', 'too_many_attempts'); end if;
  select * into k from private.recovery where code = upper(regexp_replace(coalesce(p_recovery, ''), '[^A-Za-z0-9]', '', 'g'));
  if k.room_id is null then return jsonb_build_object('error', 'not_found'); end if;
  if coalesce(private.my_slot(k.room_id), k.slot) <> k.slot then return jsonb_build_object('error', 'already_inside'); end if;
  update public.members set user_id = auth.uid(), tz = left(coalesce(p_tz, 'UTC'), 64) where room_id = k.room_id and slot = k.slot;
  return jsonb_build_object('room_id', k.room_id);
end $$;
create function public.release_seat(p_room uuid, p_slot smallint) returns void language plpgsql security definer set search_path to '' as $$
begin
  perform private.require_slot(p_room);
  update public.members set user_id = null where room_id = p_room and slot = p_slot;
  delete from private.recovery where room_id = p_room and slot = p_slot;
  update public.rooms set code = private.random_code(8) where id = p_room;
end $$;
grant select on public.rooms, public.members to authenticated;
alter table public.rooms enable row level security; alter table public.members enable row level security;
create policy r on public.rooms for select to authenticated using (private.is_member(id));
create policy m on public.members for select to authenticated using (private.is_member(room_id));
-- sala que ya existia antes de migrar
insert into public.rooms(id,code) values ('00000000-0000-0000-0000-0000000000aa','VIEJA');
insert into public.members values ('00000000-0000-0000-0000-0000000000aa',1,'00000000-0000-0000-0000-00000000000e','Vieja');
