-- Together 1.1.0 · Finanzas (personal + pareja) y Calendario compartido
-- BORRADOR: no aplicado en producción. Solo añade objetos; no modifica tablas ni RPC existentes
-- (el único enganche es un trigger en public.members, que nunca bloquea entrar a la sala).
--
-- Importes: bigint en centésimas, sin coma flotante. Con decimals = 0 solo cambia el redondeo.
-- Privado: pertenece a una "persona", no al slot. release_seat() permite a cualquiera de los dos
-- liberar el asiento del otro y ocuparlo después; si lo privado colgara del slot, se podría leer.

begin;

-- ───────────── Persona: quién ocupa de verdad cada asiento ─────────────
create table private.persons (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  slot smallint check (slot in (1, 2)),          -- null: ya no ocupa asiento
  user_id uuid not null,
  old_code text,                                 -- código de recuperación que tenía al salir
  created_at timestamptz not null default now()
);
create unique index persons_seat_uniq on private.persons(room_id, slot) where slot is not null;
create index persons_user_idx on private.persons(room_id, user_id);
create unique index persons_old_code_uniq on private.persons(old_code) where old_code is not null;
alter table private.persons enable row level security;
revoke all on private.persons from public, anon, authenticated;

insert into private.persons(room_id, slot, user_id)
select room_id, slot, user_id from public.members where user_id is not null;

create function private.track_person() returns trigger
language plpgsql security definer set search_path to '' as $$
declare
  antes uuid := case when tg_op = 'UPDATE' then old.user_id end;
  p uuid;
begin
  if new.user_id is not distinct from antes then return null; end if;

  -- reclaim_seat: misma persona, otro teléfono
  if antes is not null and new.user_id is not null then
    update private.persons set user_id = new.user_id where room_id = new.room_id and slot = new.slot;
    return null;
  end if;

  -- release_seat, o restos de un ocupante anterior
  update private.persons set slot = null,
    old_code = coalesce((select code from private.recovery r where r.room_id = new.room_id and r.slot = new.slot), old_code)
  where room_id = new.room_id and slot = new.slot;
  if new.user_id is null then return null; end if;

  -- join_room / create_room: la misma sesión recupera lo suyo; cualquier otra empieza de cero
  select id into p from private.persons
  where room_id = new.room_id and user_id = new.user_id and slot is null order by created_at limit 1;
  if p is null then
    insert into private.persons(room_id, slot, user_id) values (new.room_id, new.slot, new.user_id);
  else
    update private.persons set slot = new.slot where id = p;
  end if;
  return null;
exception when others then
  -- Finanzas nunca impide entrar a la sala. Si algo falla, my_person() no casa y no se ve nada privado.
  raise warning 'track_person: %', sqlerrm;
  return null;
end $$;
create trigger track_person after insert or update of user_id on public.members
  for each row execute function private.track_person();

create function private.my_person(p_room uuid) returns uuid
language sql stable security definer set search_path to '' as $$
  select p.id from private.persons p
  join public.members m on m.room_id = p.room_id and m.slot = p.slot and m.user_id = p.user_id
  where p.room_id = p_room and p.user_id = auth.uid()
$$;

create function private.require_person(p_room uuid) returns uuid
language plpgsql stable security definer set search_path to '' as $$
declare p uuid := private.my_person(p_room);
begin
  if p is null then raise exception 'not_member' using errcode = '42501'; end if;
  return p;
end $$;

-- ───────────── Tablas ─────────────
create table public.suite_prefs (
  room_id uuid primary key references public.rooms(id) on delete cascade,
  currency text check (currency ~ '^[A-Z]{3}$'),          -- null: formato neutro
  decimals smallint not null default 2 check (decimals in (0, 2)),
  colors jsonb not null default '{}' check (length(colors::text) <= 200),          -- {"1":"#…","2":"#…"}
  categories jsonb not null default '{}' check (length(categories::text) <= 8000), -- {clave:{label,color}}
  updated_at timestamptz not null default now()
);

create table public.fin_personal (
  id uuid primary key,
  room_id uuid not null references public.rooms(id) on delete cascade,
  person_id uuid not null references private.persons(id) on delete cascade,
  kind text not null check (kind in ('income', 'expense')),
  title text not null check (char_length(title) between 1 and 80),
  amount bigint not null check (amount between 1 and 1000000000000),
  category text not null check (char_length(category) between 1 and 40),
  spent_on date not null,
  note text check (char_length(note) <= 500),
  plan_id uuid,
  shared_id uuid,                                          -- ya pasado a compartido
  version int not null default 1,
  created_at timestamptz not null default now()
);
create index fin_personal_idx on public.fin_personal(person_id, spent_on desc);

create table public.fin_plans (
  id uuid primary key,
  room_id uuid not null references public.rooms(id) on delete cascade,
  person_id uuid not null references private.persons(id) on delete cascade,
  kind text not null check (kind in ('budget', 'debt', 'subscription', 'saving')),
  title text not null check (char_length(title) between 1 and 80),
  amount bigint not null check (amount between 1 and 1000000000000), -- tope, deuda, cuota u objetivo
  progress bigint not null default 0 check (progress between 0 and 1000000000000),
  category text check (char_length(category) between 1 and 40),
  due_on date,
  version int not null default 1,
  created_at timestamptz not null default now()
);
create index fin_plans_idx on public.fin_plans(person_id);

create table public.fin_shared (
  id uuid primary key,
  room_id uuid not null references public.rooms(id) on delete cascade,
  kind text not null check (kind in ('expense', 'settlement')),
  title text not null check (char_length(title) between 1 and 80),
  amount bigint not null check (amount between 1 and 1000000000000),
  category text not null check (char_length(category) between 1 and 40),
  payer smallint not null check (payer in (1, 2)),
  rule text not null check (rule in ('equal', 'percent', 'fixed', 'full')),
  rule_value bigint,
  share_1 bigint not null check (share_1 >= 0),
  share_2 bigint not null check (share_2 >= 0),
  spent_on date not null,
  note text check (char_length(note) <= 500),
  created_by smallint not null check (created_by in (1, 2)),
  version int not null default 1,
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  check (share_1 + share_2 = amount)
);
create index fin_shared_idx on public.fin_shared(room_id, spent_on desc);

create table public.fin_goals (
  id uuid primary key,
  room_id uuid not null references public.rooms(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  template text check (char_length(template) <= 40),
  target bigint not null check (target between 1 and 1000000000000),
  due_on date,
  color text check (color ~ '^#[0-9a-fA-F]{6}$'),
  created_by smallint not null check (created_by in (1, 2)),
  version int not null default 1,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index fin_goals_idx on public.fin_goals(room_id);

create table public.fin_contributions (
  id uuid primary key,
  goal_id uuid not null references public.fin_goals(id) on delete cascade,
  room_id uuid not null references public.rooms(id) on delete cascade,
  slot smallint not null check (slot in (1, 2)),
  amount bigint not null check (amount between 1 and 1000000000000),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index fin_contributions_idx on public.fin_contributions(goal_id);
create index fin_contributions_room_idx on public.fin_contributions(room_id);

create table public.fin_recurring (
  id uuid primary key,
  room_id uuid not null references public.rooms(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  amount bigint not null check (amount between 1 and 1000000000000),
  category text not null check (char_length(category) between 1 and 40),
  payer smallint not null check (payer in (1, 2)),
  rule text not null check (rule in ('equal', 'percent', 'fixed', 'full')),
  rule_value bigint,
  every text not null check (every in ('week', 'month', 'year')),
  next_on date not null,
  anchor_day smallint not null check (anchor_day between 1 and 31),
  on_calendar boolean not null default true,     -- el cliente lo proyecta como evento de solo lectura
  created_by smallint not null check (created_by in (1, 2)),
  version int not null default 1,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index fin_recurring_idx on public.fin_recurring(room_id);

create table public.fin_closings (
  room_id uuid not null references public.rooms(id) on delete cascade,
  month date not null check (extract(day from month) = 1),
  summary jsonb not null,
  closed_by smallint not null check (closed_by in (1, 2)),
  closed_at timestamptz not null default now(),
  primary key (room_id, month)
);

create table public.cal_events (
  id uuid primary key,
  room_id uuid not null references public.rooms(id) on delete cascade,
  kind text not null check (kind in ('event', 'todo')),
  title text not null check (char_length(title) <= 120),
  note text check (char_length(note) <= 1000),
  category text not null check (char_length(category) between 1 and 40),
  who smallint check (who in (1, 2)),            -- null: ambos
  starts_at timestamptz not null,
  ends_at timestamptz check (ends_at >= starts_at),
  all_day boolean not null default false,
  done_at timestamptz,
  done_by smallint check (done_by in (1, 2)),
  from_private boolean not null default false,
  created_by smallint not null check (created_by in (1, 2)),
  version int not null default 1,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index cal_events_idx on public.cal_events(room_id, starts_at);

create table public.cal_private (
  id uuid primary key,
  room_id uuid not null references public.rooms(id) on delete cascade,
  person_id uuid not null references private.persons(id) on delete cascade,
  kind text not null check (kind in ('event', 'todo')),
  title text not null check (char_length(title) between 1 and 120),
  note text check (char_length(note) <= 1000),
  category text not null check (char_length(category) between 1 and 40),
  starts_at timestamptz not null,
  ends_at timestamptz check (ends_at >= starts_at),
  all_day boolean not null default false,
  done_at timestamptz,
  event_id uuid,                                 -- copia visible en el calendario común
  version int not null default 1,
  created_at timestamptz not null default now()
);
create index cal_private_idx on public.cal_private(person_id, starts_at);

-- ───────────── RLS: solo lectura; toda escritura pasa por RPC ─────────────
do $$
declare t text;
begin
  foreach t in array array['suite_prefs','fin_shared','fin_goals','fin_contributions','fin_recurring','fin_closings','cal_events'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('create policy %I on public.%I for select to authenticated using (private.is_member(room_id))', t || '_read', t);
    execute format('alter publication supabase_realtime add table public.%I', t);
  end loop;
  -- Privadas: fuera de la publicación Realtime a propósito
  foreach t in array array['fin_personal','fin_plans','cal_private'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('create policy %I on public.%I for select to authenticated using (person_id = private.my_person(room_id))', t || '_read', t);
  end loop;
end $$;

-- ───────────── Ayudas internas ─────────────
-- Serializa las escrituras de dinero compartido de una sala y devuelve el paso de redondeo (1 o 100).
create function private.suite_lock(p_room uuid) returns bigint
language plpgsql security definer set search_path to '' as $$
declare d smallint;
begin
  insert into public.suite_prefs(room_id) values (p_room) on conflict do nothing;
  select decimals into d from public.suite_prefs where room_id = p_room for update;
  return case d when 0 then 100 else 1 end;
end $$;

-- Parte que asume el slot 1. En la equitativa, el céntimo suelto lo asume quien pagó.
create function private.split_share(p_amount bigint, p_payer smallint, p_rule text, p_value bigint, p_step bigint)
returns bigint language plpgsql immutable set search_path to '' as $$
declare half bigint;
begin
  if p_amount is null or p_amount <= 0 or p_payer is null or p_payer not in (1, 2) then raise exception 'bad_split'; end if;
  if p_rule = 'equal' then
    half := (p_amount / 2 / p_step) * p_step;
    return case when p_payer = 1 then p_amount - half else half end;
  elsif p_rule = 'percent' and p_value between 0 and 10000 then     -- puntos básicos del slot 1
    return least(p_amount, (round(p_amount::numeric * p_value / 10000 / p_step) * p_step)::bigint);
  elsif p_rule = 'fixed' and p_value between 0 and p_amount then     -- importe del slot 1
    return p_value;
  elsif p_rule = 'full' and p_value in (1, 2) then                   -- quién lo asume entero
    return case when p_value = 1 then p_amount else 0 end;
  end if;
  raise exception 'bad_split';
end $$;

-- > 0: el slot 2 le debe al 1.  < 0: el slot 1 le debe al 2.
create function private.net_balance(p_room uuid) returns bigint
language sql stable security definer set search_path to '' as $$
  select coalesce(sum(case when payer = 1 then share_2 else -share_1 end), 0)::bigint
  from public.fin_shared where room_id = p_room and deleted_at is null
$$;

create function private.next_date(p_from date, p_every text, p_anchor smallint) returns date
language sql immutable set search_path to '' as $$
  select case when p_every = 'week' then p_from + 7 else (
    select least(m + (p_anchor - 1), (m + interval '1 month')::date - 1)
    from (select (date_trunc('month', p_from::timestamp) + case p_every when 'year' then interval '1 year' else interval '1 month' end)::date as m) x
  ) end
$$;

-- ───────────── RPC ─────────────
-- Convención: el cliente genera el id. p_version = 0 crea (repetir la llamada no duplica);
-- con otra versión edita, y si ya cambió devuelve cero filas, igual que update_session.

create function public.suite_update_prefs(p_room uuid, p_patch jsonb) returns setof public.suite_prefs
language plpgsql security definer set search_path to '' as $$
declare me smallint := private.require_slot(p_room);
begin
  perform private.suite_lock(p_room);
  if p_patch ? 'color' and coalesce(p_patch->>'color', '') !~ '^#[0-9a-fA-F]{6}$' then raise exception 'bad_color'; end if;
  if p_patch ? 'categories' and jsonb_typeof(p_patch->'categories') is distinct from 'object' then raise exception 'bad_categories'; end if;
  return query update public.suite_prefs set
    currency = case when p_patch ? 'currency' then p_patch->>'currency' else currency end,
    decimals = coalesce((p_patch->>'decimals')::smallint, decimals),
    colors = case when p_patch ? 'color' then colors || jsonb_build_object(me::text, p_patch->>'color') else colors end,
    categories = categories || coalesce(p_patch->'categories', '{}'),
    updated_at = now()
  where room_id = p_room returning *;
end $$;

create function public.fin_save_personal(p_room uuid, p_id uuid, p_version int, p_data jsonb) returns setof public.fin_personal
language plpgsql security definer set search_path to '' as $$
declare me uuid := private.require_person(p_room);
begin
  if p_version = 0 then
    if (select count(*) from public.fin_personal where person_id = me) >= 20000 then raise exception 'too_many'; end if;
    insert into public.fin_personal(id, room_id, person_id, kind, title, amount, category, spent_on, note, plan_id)
    values (p_id, p_room, me, p_data->>'kind', btrim(p_data->>'title'), (p_data->>'amount')::bigint, p_data->>'category',
      (p_data->>'spent_on')::date, p_data->>'note', (p_data->>'plan_id')::uuid) on conflict (id) do nothing;
    return query select * from public.fin_personal where id = p_id and person_id = me;
  else
    return query update public.fin_personal set kind = p_data->>'kind', title = btrim(p_data->>'title'),
      amount = (p_data->>'amount')::bigint, category = p_data->>'category', spent_on = (p_data->>'spent_on')::date,
      note = p_data->>'note', plan_id = (p_data->>'plan_id')::uuid, version = version + 1
    where id = p_id and person_id = me and version = p_version returning *;
  end if;
end $$;

create function public.fin_save_plan(p_room uuid, p_id uuid, p_version int, p_data jsonb) returns setof public.fin_plans
language plpgsql security definer set search_path to '' as $$
declare me uuid := private.require_person(p_room);
begin
  if p_version = 0 then
    if (select count(*) from public.fin_plans where person_id = me) >= 500 then raise exception 'too_many'; end if;
    insert into public.fin_plans(id, room_id, person_id, kind, title, amount, progress, category, due_on)
    values (p_id, p_room, me, p_data->>'kind', btrim(p_data->>'title'), (p_data->>'amount')::bigint,
      coalesce((p_data->>'progress')::bigint, 0), p_data->>'category', (p_data->>'due_on')::date) on conflict (id) do nothing;
    return query select * from public.fin_plans where id = p_id and person_id = me;
  else
    return query update public.fin_plans set title = btrim(p_data->>'title'), amount = (p_data->>'amount')::bigint,
      progress = coalesce((p_data->>'progress')::bigint, 0), category = p_data->>'category',
      due_on = (p_data->>'due_on')::date, version = version + 1
    where id = p_id and person_id = me and version = p_version returning *;
  end if;
end $$;

create function public.fin_save_shared(p_room uuid, p_id uuid, p_version int, p_data jsonb) returns setof public.fin_shared
language plpgsql security definer set search_path to '' as $$
declare
  me smallint := private.require_slot(p_room);
  step bigint := private.suite_lock(p_room);
  total bigint := (p_data->>'amount')::bigint;
  pays smallint := (p_data->>'payer')::smallint;
  val bigint := (p_data->>'rule_value')::bigint;
  s1 bigint := private.split_share(total, pays, p_data->>'rule', val, step);
begin
  if p_version = 0 then
    if (select count(*) from public.fin_shared where room_id = p_room) >= 20000 then raise exception 'too_many'; end if;
    insert into public.fin_shared(id, room_id, kind, title, amount, category, payer, rule, rule_value, share_1, share_2, spent_on, note, created_by)
    values (p_id, p_room, 'expense', btrim(p_data->>'title'), total, p_data->>'category', pays, p_data->>'rule', val,
      s1, total - s1, (p_data->>'spent_on')::date, p_data->>'note', me) on conflict (id) do nothing;
    return query select * from public.fin_shared where id = p_id and room_id = p_room;
  else
    return query update public.fin_shared set title = btrim(p_data->>'title'), amount = total, category = p_data->>'category',
      payer = pays, rule = p_data->>'rule', rule_value = val, share_1 = s1, share_2 = total - s1,
      spent_on = (p_data->>'spent_on')::date, note = p_data->>'note', version = version + 1
    where id = p_id and room_id = p_room and version = p_version and kind = 'expense' and deleted_at is null returning *;
  end if;
end $$;

-- «Pasar a compartido»: copia un gasto personal mío. El personal queda marcado y no se puede pasar dos veces.
create function public.fin_share(p_entry uuid, p_id uuid, p_rule text, p_value bigint) returns setof public.fin_shared
language plpgsql security definer set search_path to '' as $$
declare
  e public.fin_personal;
  me smallint;
  s1 bigint;
begin
  select * into e from public.fin_personal where id = p_entry and person_id = private.my_person(room_id) for update;
  if e.id is null then raise exception 'not_found'; end if;
  if e.kind <> 'expense' then raise exception 'not_expense'; end if;
  me := private.require_slot(e.room_id);
  if e.shared_id is null then
    s1 := private.split_share(e.amount, me, p_rule, p_value, private.suite_lock(e.room_id));
    -- la nota no viaja: puede contener algo privado
    insert into public.fin_shared(id, room_id, kind, title, amount, category, payer, rule, rule_value, share_1, share_2, spent_on, created_by)
    values (p_id, e.room_id, 'expense', e.title, e.amount, e.category, me, p_rule, p_value, s1, e.amount - s1, e.spent_on, me);
    update public.fin_personal set shared_id = p_id, version = version + 1 where id = p_entry;
    e.shared_id := p_id;
  end if;
  return query select * from public.fin_shared where id = e.shared_id;
end $$;

create function public.fin_balance(p_room uuid) returns bigint
language plpgsql stable security definer set search_path to '' as $$
begin
  perform private.require_slot(p_room);
  return private.net_balance(p_room);
end $$;

-- p_expected es el saldo que se veía en pantalla: si cambió entretanto, no liquida y devuelve cero filas.
create function public.fin_settle(p_room uuid, p_id uuid, p_expected bigint, p_on date) returns setof public.fin_shared
language plpgsql security definer set search_path to '' as $$
declare
  me smallint := private.require_slot(p_room);
  net bigint;
  debtor smallint;
begin
  perform private.suite_lock(p_room);
  if exists (select 1 from public.fin_shared where id = p_id and room_id = p_room) then
    return query select * from public.fin_shared where id = p_id; return;
  end if;
  net := private.net_balance(p_room);
  if net = 0 or net is distinct from p_expected then return; end if;
  debtor := case when net > 0 then 2 else 1 end;
  return query insert into public.fin_shared(id, room_id, kind, title, amount, category, payer, rule, rule_value, share_1, share_2, spent_on, created_by)
  values (p_id, p_room, 'settlement', 'Saldo liquidado', abs(net), 'ajuste', debtor, 'full', 3 - debtor,
    case when debtor = 2 then abs(net) else 0 end, case when debtor = 1 then abs(net) else 0 end, p_on, me) returning *;
end $$;

create function public.fin_save_goal(p_room uuid, p_id uuid, p_version int, p_data jsonb) returns setof public.fin_goals
language plpgsql security definer set search_path to '' as $$
declare me smallint := private.require_slot(p_room);
begin
  if p_version = 0 then
    if (select count(*) from public.fin_goals where room_id = p_room) >= 200 then raise exception 'too_many'; end if;
    insert into public.fin_goals(id, room_id, title, template, target, due_on, color, created_by)
    values (p_id, p_room, btrim(p_data->>'title'), p_data->>'template', (p_data->>'target')::bigint,
      (p_data->>'due_on')::date, p_data->>'color', me) on conflict (id) do nothing;
    return query select * from public.fin_goals where id = p_id and room_id = p_room;
  else
    return query update public.fin_goals set title = btrim(p_data->>'title'), target = (p_data->>'target')::bigint,
      due_on = (p_data->>'due_on')::date, color = p_data->>'color', version = version + 1
    where id = p_id and room_id = p_room and version = p_version and deleted_at is null returning *;
  end if;
end $$;

-- Los aportes son un registro manual; no alteran el saldo entre los dos.
create function public.fin_contribute(p_goal uuid, p_id uuid, p_amount bigint) returns setof public.fin_contributions
language plpgsql security definer set search_path to '' as $$
declare
  g public.fin_goals;
  me smallint;
begin
  select * into g from public.fin_goals where id = p_goal and deleted_at is null;
  if g.id is null then raise exception 'not_found'; end if;
  me := private.require_slot(g.room_id);
  if (select count(*) from public.fin_contributions where goal_id = p_goal) >= 5000 then raise exception 'too_many'; end if;
  insert into public.fin_contributions(id, goal_id, room_id, slot, amount)
  values (p_id, p_goal, g.room_id, me, p_amount) on conflict (id) do nothing;
  return query select * from public.fin_contributions where id = p_id and goal_id = p_goal;
end $$;

create function public.fin_save_recurring(p_room uuid, p_id uuid, p_version int, p_data jsonb) returns setof public.fin_recurring
language plpgsql security definer set search_path to '' as $$
declare
  me smallint := private.require_slot(p_room);
  d date := (p_data->>'next_on')::date;
begin
  perform private.split_share((p_data->>'amount')::bigint, (p_data->>'payer')::smallint, p_data->>'rule', (p_data->>'rule_value')::bigint, 1);
  if p_version = 0 then
    if (select count(*) from public.fin_recurring where room_id = p_room) >= 500 then raise exception 'too_many'; end if;
    insert into public.fin_recurring(id, room_id, title, amount, category, payer, rule, rule_value, every, next_on, anchor_day, on_calendar, created_by)
    values (p_id, p_room, btrim(p_data->>'title'), (p_data->>'amount')::bigint, p_data->>'category', (p_data->>'payer')::smallint,
      p_data->>'rule', (p_data->>'rule_value')::bigint, p_data->>'every', d, extract(day from d),
      coalesce((p_data->>'on_calendar')::boolean, true), me) on conflict (id) do nothing;
    return query select * from public.fin_recurring where id = p_id and room_id = p_room;
  else
    return query update public.fin_recurring set title = btrim(p_data->>'title'), amount = (p_data->>'amount')::bigint,
      category = p_data->>'category', payer = (p_data->>'payer')::smallint, rule = p_data->>'rule',
      rule_value = (p_data->>'rule_value')::bigint, every = p_data->>'every', next_on = d,
      anchor_day = case when d = next_on then anchor_day else extract(day from d) end,
      on_calendar = coalesce((p_data->>'on_calendar')::boolean, on_calendar), version = version + 1
    where id = p_id and room_id = p_room and version = p_version and deleted_at is null returning *;
  end if;
end $$;

-- Registra la cuota y avanza la fecha. Si los dos pulsan a la vez, la versión deja pasar solo a uno.
create function public.fin_pay_recurring(p_recurring uuid, p_id uuid, p_version int, p_amount bigint default null) returns setof public.fin_shared
language plpgsql security definer set search_path to '' as $$
declare
  r public.fin_recurring;
  me smallint;
  step bigint;
  total bigint;
  s1 bigint;
begin
  select * into r from public.fin_recurring where id = p_recurring;
  if r.id is null then raise exception 'not_found'; end if;
  me := private.require_slot(r.room_id);
  step := private.suite_lock(r.room_id);
  select * into r from public.fin_recurring where id = p_recurring for update;
  if r.version <> p_version or r.deleted_at is not null then return; end if;
  total := coalesce(p_amount, r.amount);
  s1 := private.split_share(total, r.payer, r.rule, r.rule_value, step);
  update public.fin_recurring set next_on = private.next_date(next_on, every, anchor_day), version = version + 1 where id = r.id;
  return query insert into public.fin_shared(id, room_id, kind, title, amount, category, payer, rule, rule_value, share_1, share_2, spent_on, created_by)
  values (p_id, r.room_id, 'expense', r.title, total, r.category, r.payer, r.rule, r.rule_value, s1, total - s1, r.next_on, me) returning *;
end $$;

-- Foto del mes. No bloquea los movimientos: si se corrige algo, se vuelve a cerrar.
create function public.fin_close_month(p_room uuid, p_month date) returns setof public.fin_closings
language plpgsql security definer set search_path to '' as $$
declare
  me smallint := private.require_slot(p_room);
  m date := date_trunc('month', p_month::timestamp)::date;
  s jsonb;
begin
  perform private.suite_lock(p_room);
  with g as (
    select * from public.fin_shared where room_id = p_room and deleted_at is null and kind = 'expense'
      and spent_on >= m and spent_on < (m + interval '1 month')::date
  )
  select jsonb_build_object(
    'total', coalesce(sum(amount), 0), 'count', count(*),
    'paid_1', coalesce(sum(amount) filter (where payer = 1), 0), 'paid_2', coalesce(sum(amount) filter (where payer = 2), 0),
    'share_1', coalesce(sum(share_1), 0), 'share_2', coalesce(sum(share_2), 0),
    'categories', (select coalesce(jsonb_object_agg(category, t), '{}') from (select category, sum(amount) t from g group by category) c),
    'balance', private.net_balance(p_room)) into s from g;
  return query insert into public.fin_closings(room_id, month, summary, closed_by) values (p_room, m, s, me)
  on conflict (room_id, month) do update set summary = excluded.summary, closed_by = excluded.closed_by, closed_at = now() returning *;
end $$;

create function public.cal_save(p_room uuid, p_id uuid, p_version int, p_data jsonb) returns setof public.cal_events
language plpgsql security definer set search_path to '' as $$
declare me smallint := private.require_slot(p_room);
begin
  if btrim(coalesce(p_data->>'title', '')) = '' then raise exception 'bad_title'; end if;
  if p_version = 0 then
    if (select count(*) from public.cal_events where room_id = p_room) >= 20000 then raise exception 'too_many'; end if;
    insert into public.cal_events(id, room_id, kind, title, note, category, who, starts_at, ends_at, all_day, created_by)
    values (p_id, p_room, p_data->>'kind', btrim(p_data->>'title'), p_data->>'note', p_data->>'category', (p_data->>'who')::smallint,
      (p_data->>'starts_at')::timestamptz, (p_data->>'ends_at')::timestamptz, coalesce((p_data->>'all_day')::boolean, false), me)
    on conflict (id) do nothing;
    return query select * from public.cal_events where id = p_id and room_id = p_room;
  else
    -- las copias de pendientes privados solo las cambia su dueño, desde el original
    return query update public.cal_events set kind = p_data->>'kind', title = btrim(p_data->>'title'), note = p_data->>'note',
      category = p_data->>'category', who = (p_data->>'who')::smallint, starts_at = (p_data->>'starts_at')::timestamptz,
      ends_at = (p_data->>'ends_at')::timestamptz, all_day = coalesce((p_data->>'all_day')::boolean, false), version = version + 1
    where id = p_id and room_id = p_room and version = p_version and not from_private and deleted_at is null returning *;
  end if;
end $$;

create function public.cal_set_done(p_id uuid, p_done boolean) returns setof public.cal_events
language plpgsql security definer set search_path to '' as $$
declare
  e public.cal_events;
  me smallint;
begin
  select * into e from public.cal_events where id = p_id and deleted_at is null and not from_private;
  if e.id is null then raise exception 'not_found'; end if;
  me := private.require_slot(e.room_id);
  return query update public.cal_events set done_at = case when p_done then coalesce(done_at, now()) end,
    done_by = case when p_done then coalesce(done_by, me) end, version = version + 1 where id = p_id returning *;
end $$;

-- Guarda un evento o pendiente privado. Con p_data.shared = true mantiene una copia en el calendario común.
create function public.cal_save_private(p_room uuid, p_id uuid, p_version int, p_data jsonb) returns setof public.cal_private
language plpgsql security definer set search_path to '' as $$
declare
  me uuid := private.require_person(p_room);
  s smallint := private.require_slot(p_room);
  c public.cal_private;
begin
  if p_version = 0 then
    if (select count(*) from public.cal_private where person_id = me) >= 20000 then raise exception 'too_many'; end if;
    insert into public.cal_private(id, room_id, person_id, kind, title, note, category, starts_at, ends_at, all_day, done_at)
    values (p_id, p_room, me, p_data->>'kind', btrim(p_data->>'title'), p_data->>'note', p_data->>'category',
      (p_data->>'starts_at')::timestamptz, (p_data->>'ends_at')::timestamptz, coalesce((p_data->>'all_day')::boolean, false),
      case when (p_data->>'done')::boolean then now() end)
    on conflict (id) do nothing returning * into c;
    if c.id is null then return query select * from public.cal_private where id = p_id and person_id = me; return; end if;
  else
    update public.cal_private set kind = p_data->>'kind', title = btrim(p_data->>'title'), note = p_data->>'note',
      category = p_data->>'category', starts_at = (p_data->>'starts_at')::timestamptz, ends_at = (p_data->>'ends_at')::timestamptz,
      all_day = coalesce((p_data->>'all_day')::boolean, false),
      done_at = case when (p_data->>'done')::boolean then coalesce(done_at, now()) end, version = version + 1
    where id = p_id and person_id = me and version = p_version returning * into c;
    if c.id is null then return; end if;
  end if;

  if coalesce((p_data->>'shared')::boolean, false) then
    if c.event_id is null then
      c.event_id := gen_random_uuid();
      -- la nota no viaja al calendario común
      insert into public.cal_events(id, room_id, kind, title, category, who, starts_at, ends_at, all_day, done_at, done_by, from_private, created_by)
      values (c.event_id, p_room, c.kind, c.title, c.category, s, c.starts_at, c.ends_at, c.all_day, c.done_at,
        case when c.done_at is not null then s end, true, s);
      update public.cal_private set event_id = c.event_id where id = c.id;
    else
      update public.cal_events set kind = c.kind, title = c.title, category = c.category, starts_at = c.starts_at, ends_at = c.ends_at,
        all_day = c.all_day, done_at = c.done_at, done_by = case when c.done_at is not null then s end, version = version + 1
      where id = c.event_id;
    end if;
  elsif c.event_id is not null then
    perform private.erase_event(c.event_id);
    update public.cal_private set event_id = null where id = c.id;
  end if;
  return query select * from public.cal_private where id = c.id;
end $$;

-- Borrado lógico y vaciado, para que Realtime avise al otro sin dejar el texto legible.
create function private.erase_event(p_id uuid) returns void
language sql security definer set search_path to '' as $$
  update public.cal_events set deleted_at = now(), title = '', note = null, version = version + 1 where id = p_id and deleted_at is null
$$;

create function public.suite_delete(p_what text, p_id uuid) returns void
language plpgsql security definer set search_path to '' as $$
declare
  room uuid;
  ev uuid;
begin
  if p_what = 'personal' then
    delete from public.fin_personal where id = p_id and person_id = private.my_person(room_id) returning room_id into room;
  elsif p_what = 'plan' then
    delete from public.fin_plans where id = p_id and person_id = private.my_person(room_id) returning room_id into room;
  elsif p_what = 'private_event' then
    delete from public.cal_private where id = p_id and person_id = private.my_person(room_id) returning room_id, event_id into room, ev;
    if ev is not null then perform private.erase_event(ev); end if;
  elsif p_what = 'shared' then
    select room_id into room from public.fin_shared where id = p_id and private.is_member(room_id);
    if room is not null then
      perform private.suite_lock(room);
      update public.fin_shared set deleted_at = now(), version = version + 1 where id = p_id and deleted_at is null;
    end if;
  elsif p_what = 'goal' then
    update public.fin_goals set deleted_at = now(), version = version + 1 where id = p_id and private.is_member(room_id) returning room_id into room;
  elsif p_what = 'contribution' then
    -- cada uno retira solo sus aportes
    update public.fin_contributions set deleted_at = now() where id = p_id and slot = private.my_slot(room_id) returning room_id into room;
  elsif p_what = 'recurring' then
    update public.fin_recurring set deleted_at = now(), version = version + 1 where id = p_id and private.is_member(room_id) returning room_id into room;
  elsif p_what = 'event' then
    select room_id into room from public.cal_events where id = p_id and not from_private and private.is_member(room_id);
    if room is not null then perform private.erase_event(p_id); end if;
  else
    raise exception 'bad_kind';
  end if;
  if room is null then raise exception 'not_found'; end if;
end $$;

-- Si te liberaron el asiento y volviste a entrar desde otro teléfono, tu código de recuperación
-- anterior trae de vuelta tus datos privados. Nadie más conoce ese código.
create function public.suite_recover_private(p_room uuid, p_recovery text) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare
  me uuid := private.require_person(p_room);
  o uuid;
begin
  if private.too_many() then return jsonb_build_object('error', 'too_many_attempts'); end if;
  select id into o from private.persons where room_id = p_room and slot is null
    and old_code = upper(regexp_replace(coalesce(p_recovery, ''), '[^A-Za-z0-9]', '', 'g')) for update;
  if o is null then return jsonb_build_object('error', 'not_found'); end if;
  update public.fin_personal set person_id = me where person_id = o;
  update public.fin_plans set person_id = me where person_id = o;
  update public.cal_private set person_id = me where person_id = o;
  delete from private.persons where id = o;
  return jsonb_build_object('ok', true);
end $$;

-- ───────────── Permisos de ejecución ─────────────
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as sig, n.nspname, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where (n.nspname = 'public' and (p.proname ~ '^(fin|cal)_' or p.proname in ('suite_update_prefs', 'suite_delete', 'suite_recover_private')))
       or (n.nspname = 'private' and p.proname in ('track_person', 'my_person', 'require_person', 'suite_lock', 'split_share', 'net_balance', 'next_date', 'erase_event'))
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    if f.nspname = 'public' or f.proname = 'my_person' then
      execute format('grant execute on function %s to authenticated', f.sig);
    end if;
  end loop;
end $$;

commit;
