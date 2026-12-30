-- ============================================================
-- Together · base de datos, seguridad (RLS) y tiempo real
-- Pega TODO este archivo en Supabase > SQL Editor y pulsa Run.
-- Se puede ejecutar más de una vez sin perder datos.
-- ============================================================

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- ---------- Tablas ----------
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null default 'Nuestra sala' check (char_length(name) between 1 and 40),
  active_session uuid,
  timer jsonb,
  music jsonb,
  seen jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.members (
  room_id uuid not null references public.rooms(id) on delete cascade,
  slot smallint not null check (slot in (1, 2)),
  user_id uuid,
  name text not null check (char_length(name) between 1 and 24),
  tz text not null default 'UTC' check (char_length(tz) <= 64),
  favorites text[] not null default '{}' check (cardinality(favorites) <= 100),
  points integer not null default 0,
  last_seen timestamptz,
  joined_at timestamptz not null default now(),
  primary key (room_id, slot),
  unique (room_id, user_id)
);
create index if not exists members_user_idx on public.members(user_id);
alter table public.members add column if not exists last_seen timestamptz;
alter table public.members add column if not exists place jsonb;
alter table public.members add column if not exists avatar jsonb not null default '{}';

create table if not exists private.recovery (
  room_id uuid not null,
  slot smallint not null,
  code text not null unique,
  primary key (room_id, slot),
  foreign key (room_id, slot) references public.members(room_id, slot) on delete cascade
);

create table if not exists private.attempts (
  user_id uuid not null,
  at timestamptz not null default now()
);
create index if not exists attempts_idx on private.attempts(user_id, at);

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  parent_id uuid references public.sessions(id) on delete cascade,
  kind text not null check (char_length(kind) <= 40),
  title text not null check (char_length(title) <= 120),
  config jsonb not null default '{}',
  state jsonb not null default '{}',
  marks jsonb not null default '{}',
  version integer not null default 1,
  status text not null default 'active' check (status in ('active', 'done')),
  summary text check (char_length(summary) <= 1000),
  created_by smallint not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists sessions_room_idx on public.sessions(room_id, created_at desc);

-- Jugadas secretas: solo ves la de tu pareja cuando ya enviaste la tuya.
create table if not exists public.moves (
  session_id uuid not null references public.sessions(id) on delete cascade,
  key text not null check (char_length(key) <= 60),
  slot smallint not null check (slot in (1, 2)),
  value jsonb not null check (length(value::text) <= 8000),
  created_at timestamptz not null default now(),
  primary key (session_id, key, slot)
);

create table if not exists public.awards (
  session_id uuid not null references public.sessions(id) on delete cascade,
  key text not null check (char_length(key) <= 60),
  slot smallint not null check (slot in (1, 2)),
  points smallint not null check (points between 1 and 50),
  primary key (session_id, key, slot)
);

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  room_id uuid not null references public.rooms(id) on delete cascade,
  slot smallint not null check (slot in (1, 2)),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists messages_room_idx on public.messages(room_id, id desc);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  kind text not null check (kind in ('dream', 'date', 'memory', 'letter', 'capsule', 'question', 'plan', 'story')),
  slot smallint not null check (slot in (1, 2)),
  body jsonb not null default '{}' check (length(body::text) <= 20000),
  unlock_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  check (kind not in ('letter', 'capsule') or unlock_at is not null)
);
create index if not exists items_room_idx on public.items(room_id, created_at desc);

-- ---------- Funciones auxiliares ----------
create or replace function private.my_slot(p_room uuid) returns smallint
language sql stable security definer set search_path = '' as $$
  select slot from public.members where room_id = p_room and user_id = auth.uid()
$$;

create or replace function private.is_member(p_room uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members where room_id = p_room and user_id = auth.uid())
$$;

create or replace function private.is_member_text(p_room text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members where room_id::text = p_room and user_id = auth.uid())
$$;

-- Una jugada ajena se ve si: es tuya; la clave empieza por '*' (jugada abierta,
-- como las tres frases que el otro tiene que leer para adivinar); o ya entregaste
-- lo tuyo en la misma ronda. La ronda es lo que va antes de ':' en la clave, así
-- que dos personas pueden escribir cosas distintas ('3:a' y '3:g') sin verse antes.
create or replace function private.can_see_move(p_session uuid, p_key text, p_slot smallint) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.sessions s
    join public.members m on m.room_id = s.room_id and m.user_id = auth.uid()
    where s.id = p_session and (
      m.slot = p_slot
      or p_key like '*%'
      or exists (
        select 1 from public.moves x
        where x.session_id = p_session and x.slot = m.slot
          and split_part(x.key, ':', 1) = split_part(p_key, ':', 1)
      )
    )
  )
$$;

create or replace function private.random_code(p_len int) returns text
language plpgsql volatile set search_path = '' as $$
declare
  alphabet constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  bytes bytea := uuid_send(gen_random_uuid()) || uuid_send(gen_random_uuid());
  result text := '';
  i int := 0;
begin
  while length(result) < p_len loop
    -- los bytes 6 y 8 de cada uuid no son del todo aleatorios
    if (i % 16) not in (6, 8) then
      result := result || substr(alphabet, (get_byte(bytes, i) % 32) + 1, 1);
    end if;
    i := i + 1;
  end loop;
  return result;
end $$;

create or replace function private.clean_name(p text) returns text
language sql immutable set search_path = '' as $$
  select left(btrim(regexp_replace(coalesce(p, ''), '[[:cntrl:]]', '', 'g')), 24)
$$;

create or replace function private.too_many() returns boolean
language plpgsql volatile security definer set search_path = '' as $$
begin
  delete from private.attempts where at < now() - interval '1 hour';
  insert into private.attempts(user_id) values (auth.uid());
  return (select count(*) from private.attempts where user_id = auth.uid() and at > now() - interval '10 minutes') > 15;
end $$;

create or replace function private.new_recovery(p_room uuid, p_slot smallint) returns text
language sql volatile security definer set search_path = '' as $$
  insert into private.recovery(room_id, slot, code) values (p_room, p_slot, private.random_code(16))
  on conflict (room_id, slot) do update set code = excluded.code
  returning code
$$;

create or replace function private.require_slot(p_room uuid) returns smallint
language plpgsql stable security definer set search_path = '' as $$
declare s smallint := private.my_slot(p_room);
begin
  if s is null then raise exception 'not_member' using errcode = '42501'; end if;
  return s;
end $$;

-- ---------- Salas ----------
create or replace function public.server_now() returns double precision
language sql volatile set search_path = '' as $$
  select extract(epoch from clock_timestamp()) * 1000
$$;

create or replace function public.create_room(p_name text, p_tz text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  r public.rooms;
  n text := private.clean_name(p_name);
begin
  if auth.uid() is null then return jsonb_build_object('error', 'no_auth'); end if;
  if n = '' then return jsonb_build_object('error', 'bad_name'); end if;
  if (select count(*) from public.members where user_id = auth.uid()) >= 10 then
    return jsonb_build_object('error', 'too_many_rooms');
  end if;
  insert into public.rooms(code) values (private.random_code(8)) returning * into r;
  insert into public.members(room_id, slot, user_id, name, tz) values (r.id, 1, auth.uid(), n, left(coalesce(p_tz, 'UTC'), 64));
  perform private.new_recovery(r.id, 1::smallint);
  return jsonb_build_object('room_id', r.id);
end $$;

create or replace function public.join_room(p_code text, p_name text, p_tz text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  r public.rooms;
  n text := private.clean_name(p_name);
  s smallint;
begin
  if auth.uid() is null then return jsonb_build_object('error', 'no_auth'); end if;
  if private.too_many() then return jsonb_build_object('error', 'too_many_attempts'); end if;
  select * into r from public.rooms where code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')) for update;
  if r.id is null then return jsonb_build_object('error', 'not_found'); end if;
  if private.my_slot(r.id) is not null then return jsonb_build_object('room_id', r.id); end if;
  select g.slot into s from (values (1::smallint), (2::smallint)) as g(slot)
    where not exists (select 1 from public.members m where m.room_id = r.id and m.slot = g.slot and m.user_id is not null)
    order by g.slot limit 1;
  if s is null then return jsonb_build_object('error', 'room_full'); end if;
  if n = '' then return jsonb_build_object('error', 'bad_name'); end if;
  insert into public.members(room_id, slot, user_id, name, tz) values (r.id, s, auth.uid(), n, left(coalesce(p_tz, 'UTC'), 64))
  on conflict (room_id, slot) do update set user_id = excluded.user_id, name = excluded.name, tz = excluded.tz;
  perform private.new_recovery(r.id, s);
  return jsonb_build_object('room_id', r.id);
end $$;

-- Volver a tu lugar desde otro teléfono o tras borrar los datos del navegador.
create or replace function public.reclaim_seat(p_recovery text, p_tz text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare k private.recovery;
begin
  if auth.uid() is null then return jsonb_build_object('error', 'no_auth'); end if;
  if private.too_many() then return jsonb_build_object('error', 'too_many_attempts'); end if;
  select * into k from private.recovery where code = upper(regexp_replace(coalesce(p_recovery, ''), '[^A-Za-z0-9]', '', 'g'));
  if k.room_id is null then return jsonb_build_object('error', 'not_found'); end if;
  if coalesce(private.my_slot(k.room_id), k.slot) <> k.slot then return jsonb_build_object('error', 'already_inside'); end if;
  update public.members set user_id = auth.uid(), tz = left(coalesce(p_tz, 'UTC'), 64) where room_id = k.room_id and slot = k.slot;
  return jsonb_build_object('room_id', k.room_id);
end $$;

create or replace function public.my_recovery_code(p_room uuid) returns text
language sql stable security definer set search_path = '' as $$
  select code from private.recovery where room_id = p_room and slot = private.my_slot(p_room)
$$;

-- p_slot = tu lugar: sales de la sala. p_slot = el de tu pareja: liberas su lugar para volver a invitarla.
create or replace function public.release_seat(p_room uuid, p_slot smallint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_slot(p_room);
  update public.members set user_id = null where room_id = p_room and slot = p_slot;
  delete from private.recovery where room_id = p_room and slot = p_slot;
  update public.rooms set code = private.random_code(8) where id = p_room;
end $$;

create or replace function public.update_room(p_room uuid, p_patch jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_slot(p_room);
  if length(p_patch::text) > 4000 then raise exception 'too_large'; end if;
  update public.rooms set
    name = case when p_patch ? 'name' and btrim(p_patch->>'name') <> '' then left(btrim(p_patch->>'name'), 40) else name end,
    timer = case when p_patch ? 'timer' then nullif(p_patch->'timer', 'null'::jsonb) else timer end,
    music = case when p_patch ? 'music' then nullif(p_patch->'music', 'null'::jsonb) else music end
  where id = p_room;
end $$;

create or replace function public.update_me(p_room uuid, p_patch jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare s smallint := private.require_slot(p_room);
begin
  update public.members set
    name = case when private.clean_name(p_patch->>'name') <> '' then private.clean_name(p_patch->>'name') else name end,
    tz = case when p_patch ? 'tz' then left(p_patch->>'tz', 64) else tz end,
    favorites = case when jsonb_typeof(p_patch->'favorites') = 'array'
      then array(select left(x, 40) from jsonb_array_elements_text(p_patch->'favorites') x limit 100) else favorites end
  where room_id = p_room and slot = s;
end $$;

-- Marca que esta persona sigue por aquí (se usa para «estuvo hace un rato»).
create or replace function public.touch(p_room uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare s smallint := private.require_slot(p_room);
begin
  update public.members set last_seen = now()
  where room_id = p_room and slot = s and (last_seen is null or last_seen < now() - interval '40 seconds');
end $$;

-- Dónde está cada uno, a propósito impreciso: se redondea a ~1 km antes de guardar.
create or replace function public.set_place(p_room uuid, p_lat double precision, p_lng double precision) returns void
language plpgsql security definer set search_path = '' as $$
declare s smallint := private.require_slot(p_room);
begin
  if p_lat is null or p_lng is null or abs(p_lat) > 90 or abs(p_lng) > 180 then raise exception 'bad_place'; end if;
  update public.members
  set place = jsonb_build_object('lat', round(p_lat::numeric, 2), 'lng', round(p_lng::numeric, 2), 'at', extract(epoch from now()) * 1000)
  where room_id = p_room and slot = s;
end $$;

create or replace function public.clear_place(p_room uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare s smallint := private.require_slot(p_room);
begin
  update public.members set place = null where room_id = p_room and slot = s;
end $$;

-- ---------- Actividades ----------
create or replace function public.start_session(p_room uuid, p_kind text, p_title text, p_config jsonb, p_state jsonb, p_parent uuid default null)
returns setof public.sessions
language plpgsql security definer set search_path = '' as $$
declare
  me smallint := private.require_slot(p_room);
  s public.sessions;
begin
  if length(p_config::text) > 60000 or length(p_state::text) > 60000 then raise exception 'too_large'; end if;
  if p_parent is not null and not exists (select 1 from public.sessions where id = p_parent and room_id = p_room) then
    raise exception 'bad_parent';
  end if;
  insert into public.sessions(room_id, parent_id, kind, title, config, state, created_by)
  values (p_room, p_parent, p_kind, p_title, p_config, p_state, me) returning * into s;
  if p_parent is null then update public.rooms set active_session = s.id where id = p_room; end if;
  return next s;
end $$;

-- Solo guarda si nadie cambió la partida mientras tanto (control de versión).
create or replace function public.update_session(p_session uuid, p_version integer, p_state jsonb) returns setof public.sessions
language plpgsql security definer set search_path = '' as $$
declare s public.sessions;
begin
  select * into s from public.sessions where id = p_session for update;
  if s.id is null then raise exception 'not_found'; end if;
  perform private.require_slot(s.room_id);
  if length(p_state::text) > 400000 then raise exception 'too_large'; end if;
  if s.version <> p_version or s.status <> 'active' then return; end if;
  return query update public.sessions set state = p_state, version = version + 1, updated_at = now()
    where id = p_session returning *;
end $$;

create or replace function public.submit_move(p_session uuid, p_key text, p_value jsonb) returns setof public.sessions
language plpgsql security definer set search_path = '' as $$
declare
  s public.sessions;
  me smallint;
  added int;
begin
  select * into s from public.sessions where id = p_session for update;
  if s.id is null then raise exception 'not_found'; end if;
  me := private.require_slot(s.room_id);
  if s.status <> 'active' then return query select * from public.sessions where id = p_session; return; end if;
  if (select count(*) from public.moves where session_id = p_session) > 600 then raise exception 'too_many_moves'; end if;
  insert into public.moves(session_id, key, slot, value) values (p_session, p_key, me, p_value) on conflict do nothing;
  get diagnostics added = row_count;
  if added > 0 then
    update public.sessions set version = version + 1, updated_at = now(),
      marks = marks || jsonb_build_object(p_key, coalesce(marks->p_key, '[]'::jsonb) || to_jsonb(me))
    where id = p_session;
  end if;
  return query select * from public.sessions where id = p_session;
end $$;

-- Cada premio se suma una sola vez aunque lo pidan los dos teléfonos.
create or replace function public.award(p_session uuid, p_key text, p_slot smallint, p_points smallint) returns void
language plpgsql security definer set search_path = '' as $$
declare
  room uuid;
  added int;
begin
  select room_id into room from public.sessions where id = p_session;
  if room is null then raise exception 'not_found'; end if;
  perform private.require_slot(room);
  insert into public.awards(session_id, key, slot, points) values (p_session, p_key, p_slot, p_points) on conflict do nothing;
  get diagnostics added = row_count;
  if added > 0 then
    update public.members set points = points + p_points where room_id = room and slot = p_slot;
  end if;
end $$;

create or replace function public.end_session(p_session uuid, p_summary text) returns void
language plpgsql security definer set search_path = '' as $$
declare s public.sessions;
begin
  select * into s from public.sessions where id = p_session for update;
  if s.id is null then raise exception 'not_found'; end if;
  perform private.require_slot(s.room_id);
  update public.sessions set status = 'done', summary = coalesce(left(p_summary, 1000), summary), version = version + 1, updated_at = now() where id = p_session;
  update public.rooms set active_session = null where id = s.room_id and active_session = p_session;
end $$;

create or replace function public.resume_session(p_session uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare s public.sessions;
begin
  select * into s from public.sessions where id = p_session;
  if s.id is null or s.status <> 'active' or s.parent_id is not null then raise exception 'not_resumable'; end if;
  perform private.require_slot(s.room_id);
  update public.rooms set active_session = p_session where id = s.room_id;
end $$;

-- ---------- Cartas, cápsula y listas ----------
-- Muestra que existe algo sellado, sin revelar su contenido.
create or replace function public.sealed_items(p_room uuid)
returns table (id uuid, kind text, slot smallint, title text, unlock_at timestamptz, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select i.id, i.kind, i.slot, case when i.kind = 'letter' then i.body->>'title' end, i.unlock_at, i.created_at
  from public.items i
  where i.room_id = p_room and private.is_member(p_room) and i.kind in ('letter', 'capsule')
    and i.deleted_at is null and i.unlock_at > now()
  order by i.unlock_at
$$;

create or replace function public.delete_item(p_item uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  i public.items;
  me smallint;
begin
  select * into i from public.items where id = p_item;
  if i.id is null then raise exception 'not_found'; end if;
  me := private.require_slot(i.room_id);
  if i.kind in ('letter', 'capsule') and i.slot <> me then raise exception 'not_yours' using errcode = '42501'; end if;
  update public.items set deleted_at = now(), body = '{}', updated_at = now() where id = p_item;
end $$;

-- ---------- Permisos: nada para visitantes, lo mínimo para participantes ----------
revoke all on public.rooms, public.members, public.sessions, public.moves, public.awards, public.messages, public.items from anon, authenticated;
grant usage on schema public to authenticated;
grant select on public.rooms, public.members, public.sessions, public.moves, public.messages, public.items to authenticated;
grant insert (room_id, slot, body) on public.messages to authenticated;
grant insert (room_id, kind, slot, body, unlock_at) on public.items to authenticated;
grant update (body, updated_at) on public.items to authenticated;

revoke execute on all functions in schema private from public, anon;
grant execute on function private.my_slot(uuid), private.is_member(uuid), private.is_member_text(text),
  private.can_see_move(uuid, text, smallint) to authenticated;

do $$
declare f text;
begin
  foreach f in array array[
    'server_now()', 'create_room(text, text)', 'join_room(text, text, text)', 'reclaim_seat(text, text)',
    'my_recovery_code(uuid)', 'release_seat(uuid, smallint)', 'update_room(uuid, jsonb)', 'update_me(uuid, jsonb)',
    'start_session(uuid, text, text, jsonb, jsonb, uuid)', 'update_session(uuid, integer, jsonb)',
    'submit_move(uuid, text, jsonb)', 'award(uuid, text, smallint, smallint)', 'end_session(uuid, text)',
    'resume_session(uuid)', 'sealed_items(uuid)', 'delete_item(uuid)', 'touch(uuid)',
    'replay_session(uuid, text, text, jsonb, jsonb)', 'remember(uuid, text, text[])',
    'set_avatar(uuid, jsonb)',
    'set_place(uuid, double precision, double precision)', 'clear_place(uuid)'
  ] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;


-- Revancha: si los dos tocan "Otra ronda" a la vez, el segundo entra en la
-- partida que acaba de crear el primero en vez de abrir otra por su cuenta.
alter table public.sessions add column if not exists replaces uuid references public.sessions(id) on delete set null;
create unique index if not exists sessions_replaces_uniq on public.sessions(replaces) where replaces is not null;

create or replace function public.replay_session(p_from uuid, p_kind text, p_title text, p_config jsonb, p_state jsonb)
returns setof public.sessions
language plpgsql security definer set search_path = '' as $$
declare
  anterior public.sessions;
  s public.sessions;
  me smallint;
begin
  select * into anterior from public.sessions where id = p_from;
  if anterior.id is null then raise exception 'not_found'; end if;
  me := private.require_slot(anterior.room_id);
  if length(p_config::text) > 60000 or length(p_state::text) > 60000 then raise exception 'too_large'; end if;

  select * into s from public.sessions where replaces = p_from;
  if s.id is not null then
    update public.rooms set active_session = s.id where id = anterior.room_id and anterior.parent_id is null;
    return next s; return;
  end if;

  insert into public.sessions(room_id, parent_id, kind, title, config, state, created_by, replaces)
  values (anterior.room_id, anterior.parent_id, p_kind, p_title, p_config, p_state, me, p_from)
  on conflict do nothing returning * into s;

  if s.id is null then select * into s from public.sessions where replaces = p_from; end if;
  if anterior.parent_id is null then update public.rooms set active_session = s.id where id = anterior.room_id; end if;
  return next s;
end $$;


alter table public.rooms add column if not exists seen jsonb not null default '{}';

-- El avatar lo cambia cada uno en su propio sitio, nunca el del otro.
create or replace function public.set_avatar(p_room uuid, p_avatar jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare me smallint;
begin
  me := private.require_slot(p_room);
  if length(p_avatar::text) > 500 then raise exception 'too_large'; end if;
  update public.members set avatar = p_avatar where room_id = p_room and slot = me;
end $$;

-- Lo que ya jugaron, guardado en la sala y no en cada teléfono, para que no
-- vuelva a salir aunque empiece la partida el otro.
create or replace function public.remember(p_room uuid, p_bank text, p_ids text[]) returns void
language plpgsql security definer set search_path = '' as $$
declare
  actuales jsonb;
  nuevos jsonb;
  todo jsonb;
begin
  perform private.require_slot(p_room);
  if char_length(p_bank) > 40 or coalesce(array_length(p_ids, 1), 0) > 60 then raise exception 'too_large'; end if;
  if coalesce(array_length(p_ids, 1), 0) = 0 then return; end if;
  select coalesce(seen, '{}'::jsonb) into todo from public.rooms where id = p_room;
  if length(todo::text) > 60000 then todo := '{}'::jsonb; end if;
  actuales := coalesce(todo -> p_bank, '[]'::jsonb);
  nuevos := actuales || to_jsonb(p_ids);
  if jsonb_array_length(nuevos) > 300 then
    nuevos := (select coalesce(jsonb_agg(v), '[]'::jsonb) from (
      select v from jsonb_array_elements(nuevos) v offset jsonb_array_length(nuevos) - 300) t);
  end if;
  update public.rooms set seen = todo || jsonb_build_object(p_bank, nuevos) where id = p_room;
end $$;

-- ---------- RLS ----------
alter table public.rooms enable row level security;
alter table public.members enable row level security;
alter table public.sessions enable row level security;
alter table public.moves enable row level security;
alter table public.awards enable row level security;
alter table public.messages enable row level security;
alter table public.items enable row level security;
alter table private.recovery enable row level security;
alter table private.attempts enable row level security;

drop policy if exists rooms_read on public.rooms;
create policy rooms_read on public.rooms for select to authenticated using (private.is_member(id));

drop policy if exists members_read on public.members;
create policy members_read on public.members for select to authenticated using (private.is_member(room_id));

drop policy if exists sessions_read on public.sessions;
create policy sessions_read on public.sessions for select to authenticated using (private.is_member(room_id));

drop policy if exists moves_read on public.moves;
create policy moves_read on public.moves for select to authenticated using (private.can_see_move(session_id, key, slot));

drop policy if exists messages_read on public.messages;
create policy messages_read on public.messages for select to authenticated using (private.is_member(room_id));
drop policy if exists messages_write on public.messages;
create policy messages_write on public.messages for insert to authenticated with check (slot = private.my_slot(room_id));

drop policy if exists items_read on public.items;
create policy items_read on public.items for select to authenticated using (
  private.is_member(room_id) and (
    kind not in ('letter', 'capsule')
    or unlock_at <= now()
    or (kind = 'letter' and slot = private.my_slot(room_id))
  )
);
drop policy if exists items_write on public.items;
create policy items_write on public.items for insert to authenticated with check (slot = private.my_slot(room_id));
drop policy if exists items_edit on public.items;
create policy items_edit on public.items for update to authenticated
  using (private.is_member(room_id) and kind not in ('letter', 'capsule') and deleted_at is null)
  with check (private.is_member(room_id) and kind not in ('letter', 'capsule'));

-- ---------- Tiempo real ----------
do $$
declare t text;
begin
  foreach t in array array['rooms', 'members', 'sessions', 'messages', 'items'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- Canal privado de la sala (presencia, reacciones y trazos del dibujo)
drop policy if exists together_channel_read on realtime.messages;
create policy together_channel_read on realtime.messages for select to authenticated
  using (private.is_member_text(split_part(realtime.topic(), ':', 2)));
drop policy if exists together_channel_write on realtime.messages;
create policy together_channel_write on realtime.messages for insert to authenticated
  with check (private.is_member_text(split_part(realtime.topic(), ':', 2)));

-- ---------- Fotos (bucket privado, máx. 1 MB por foto ya comprimida) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('room-photos', 'room-photos', false, 1048576, array['image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = 1048576, allowed_mime_types = array['image/jpeg'];

drop policy if exists together_photos_read on storage.objects;
create policy together_photos_read on storage.objects for select to authenticated
  using (bucket_id = 'room-photos' and private.is_member_text(split_part(name, '/', 1)));
drop policy if exists together_photos_add on storage.objects;
create policy together_photos_add on storage.objects for insert to authenticated
  with check (bucket_id = 'room-photos' and private.is_member_text(split_part(name, '/', 1)));
drop policy if exists together_photos_delete on storage.objects;
create policy together_photos_delete on storage.objects for delete to authenticated
  using (bucket_id = 'room-photos' and private.is_member_text(split_part(name, '/', 1)));
