-- Pruebas de supabase/finanzas-calendario.sql. Solo para una base local desechable, nunca para producción.
\set ON_ERROR_STOP on
\pset format unaligned
\pset tuples_only on
create function public.t_ok(c boolean, what text) returns text language plpgsql as $$
begin if c is distinct from true then raise exception 'FALLA: %', what; end if; return 'ok  ' || what; end $$;
create function public.t_err(q text, msg text, what text) returns text language plpgsql as $$
begin
  begin execute q; exception when others then
    if sqlerrm like '%' || msg || '%' then return 'ok  ' || what; end if;
    raise exception 'FALLA: % (error inesperado: %)', what, sqlerrm;
  end;
  raise exception 'FALLA: % (no dio error)', what;
end $$;
\set A 00000000-0000-0000-0000-00000000000a
\set B 00000000-0000-0000-0000-00000000000b
\set C 00000000-0000-0000-0000-00000000000c
\set D 00000000-0000-0000-0000-00000000000d
\set E 00000000-0000-0000-0000-00000000000e
select t_ok((select count(*) = 1 from private.persons), 'los miembros existentes reciben su persona al migrar');

set role authenticated;
set request.uid = :'A';
select create_room('Uno', 'UTC')->>'room_id' as room \gset
select code from rooms where id = :'room' \gset
set request.uid = :'B';
select join_room(:'code', 'Dos', 'UTC') \g /dev/null
select my_recovery_code(:'room') as rb \gset

-- Privacidad
select t_ok((select count(*) = 1 from fin_save_personal(:'room', '10000000-0000-0000-0000-000000000001', 0, '{"kind":"expense","title":"Regalo","amount":5001,"category":"regalos","spent_on":"2027-01-05","note":"sorpresa"}')), 'crear gasto personal');
select t_ok((select count(*) = 1 from fin_save_personal(:'room', '10000000-0000-0000-0000-000000000001', 0, '{"kind":"expense","title":"Regalo","amount":5001,"category":"regalos","spent_on":"2027-01-05"}')), 'repetir la llamada no duplica');
select fin_save_plan(:'room', '10000000-0000-0000-0000-000000000002', 0, '{"kind":"budget","title":"Comida","amount":30000}') \g /dev/null
select cal_save_private(:'room', '10000000-0000-0000-0000-000000000003', 0, '{"kind":"todo","title":"Dentista","category":"salud","starts_at":"2027-01-08T10:00Z","note":"secreto"}') \g /dev/null
select t_ok((select count(*) = 1 from fin_personal), 'el dueño ve lo suyo');
set request.uid = :'A';
select t_ok((select count(*) from fin_personal) + (select count(*) from fin_plans) + (select count(*) from cal_private) = 0, 'el otro miembro no ve finanzas ni pendientes privados');
select t_ok((select count(*) = 0 from fin_save_personal(:'room', '10000000-0000-0000-0000-000000000001', 0, '{"kind":"expense","title":"x","amount":1,"category":"x","spent_on":"2027-01-05"}')), 'adivinar el id no devuelve el registro ajeno');
select t_ok((select count(*) = 0 from fin_save_personal(:'room', '10000000-0000-0000-0000-000000000001', 1, '{"kind":"expense","title":"x","amount":1,"category":"x","spent_on":"2027-01-05"}')), 'no puede editar lo ajeno');
select t_err($$select suite_delete('personal','10000000-0000-0000-0000-000000000001')$$, 'not_found', 'no puede borrar lo ajeno');
select t_err($$select fin_share('10000000-0000-0000-0000-000000000001', gen_random_uuid(), 'equal', null)$$, 'not_found', 'no puede pasar a compartido lo ajeno');
select t_err($$select * from private.persons$$, 'permission denied', 'la tabla de personas no es legible');
select t_err($$insert into fin_shared default values$$, 'permission denied', 'no se escribe directo en las tablas');
select t_err($$select private.net_balance(gen_random_uuid())$$, 'permission denied', 'las funciones internas no se pueden llamar');

-- Compartido y saldos
select fin_save_shared(:'room', '20000000-0000-0000-0000-000000000001', 0, '{"title":"Cena","amount":10001,"category":"comida","payer":1,"rule":"equal","spent_on":"2027-01-05"}') \g /dev/null
select t_ok((select share_1 = 5001 and share_2 = 5000 from fin_shared), 'mitades: el céntimo suelto lo asume quien pagó');
select t_ok(fin_balance(:'room') = 5000, 'saldo: el 2 debe 50,00 al 1');
set request.uid = :'B';
select t_ok((select share_1 = 2500 and share_2 = 2501 from fin_share('10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000002', 'equal', null)), 'pasar a compartido divide el gasto');
select t_ok((select count(*) = 1 from fin_share('10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000099', 'equal', null) where id = '20000000-0000-0000-0000-000000000002'), 'no se puede pasar dos veces');
set request.uid = :'A';
select t_ok((select note is null from fin_shared where id = '20000000-0000-0000-0000-000000000002'), 'la nota privada no viaja');
select t_ok(fin_balance(:'room') = 2500, 'saldo neto tras los dos gastos');
select t_ok((select count(*) = 0 from fin_settle(:'room', '20000000-0000-0000-0000-000000000003', 5000, '2027-01-06')), 'no liquida si el saldo en pantalla está viejo');
select t_ok((select payer = 2 and amount = 2500 from fin_settle(:'room', '20000000-0000-0000-0000-000000000003', 2500, '2027-01-06')), 'liquidar registra el pago del deudor');
select t_ok(fin_balance(:'room') = 0, 'tras liquidar queda en cero');
select t_ok((select count(*) = 1 from fin_settle(:'room', '20000000-0000-0000-0000-000000000003', 2500, '2027-01-06')), 'liquidar dos veces no duplica');
select t_ok(fin_balance(:'room') = 0, 'sigue en cero');
select fin_save_shared(:'room', '20000000-0000-0000-0000-000000000004', 0, '{"title":"Luz","amount":10000,"category":"casa","payer":2,"rule":"percent","rule_value":6000,"spent_on":"2027-01-31"}') \g /dev/null
select t_ok(fin_balance(:'room') = -6000, 'porcentual 60/40: el 1 debe 60,00');
select fin_save_shared(:'room', '20000000-0000-0000-0000-000000000004', 1, '{"title":"Luz","amount":10000,"category":"casa","payer":2,"rule":"fixed","rule_value":2500,"spent_on":"2027-01-31"}') \g /dev/null
select t_ok(fin_balance(:'room') = -2500, 'editar a monto fijo recalcula');
select t_ok((select count(*) = 0 from fin_save_shared(:'room', '20000000-0000-0000-0000-000000000004', 1, '{"title":"Luz","amount":1,"category":"casa","payer":2,"rule":"full","rule_value":1,"spent_on":"2027-01-31"}')), 'una versión vieja no pisa la nueva');
select t_err(format($$select fin_save_shared(%L, gen_random_uuid(), 0, '{"title":"x","amount":10,"category":"c","payer":1,"rule":"fixed","rule_value":11,"spent_on":"2027-01-31"}')$$, :'room'), 'bad_split', 'monto fijo mayor que el total se rechaza');
select t_err(format($$select fin_save_shared(%L, gen_random_uuid(), 0, '{"title":"x","amount":10,"category":"c","payer":1,"rule":"percent","spent_on":"2027-01-31"}')$$, :'room'), 'bad_split', 'porcentaje ausente se rechaza');
select t_ok((select (summary->>'total')::bigint = 25002 and (summary->'categories'->>'casa')::bigint = 10000 from fin_close_month(:'room', '2027-01-15')), 'cierre de mes: suma gastos y excluye liquidaciones');
select suite_update_prefs(:'room', '{"decimals":0,"currency":"CLP","color":"#aabbcc"}') \g /dev/null
select t_ok((select share_1 = 500 and share_2 = 400 or share_1 = 500 and share_2 = 500 from fin_save_shared(:'room', '20000000-0000-0000-0000-000000000005', 0, '{"title":"Pan","amount":900,"category":"comida","payer":1,"rule":"equal","spent_on":"2027-02-01"}')), 'moneda sin decimales: partes enteras');

-- Recurrentes
select fin_save_recurring(:'room', '30000000-0000-0000-0000-000000000001', 0, '{"title":"Renta","amount":100000,"category":"casa","payer":1,"rule":"equal","every":"month","next_on":"2027-01-31"}') \g /dev/null
select t_ok((select count(*) = 1 from fin_pay_recurring('30000000-0000-0000-0000-000000000001', gen_random_uuid(), 1)), 'pagar cuota');
select t_ok((select next_on = '2027-02-28' from fin_recurring), 'del 31 de enero pasa al 28 de febrero');
select t_ok((select count(*) = 0 from fin_pay_recurring('30000000-0000-0000-0000-000000000001', gen_random_uuid(), 1)), 'dos pulsaciones a la vez pagan una sola cuota');
select fin_pay_recurring('30000000-0000-0000-0000-000000000001', gen_random_uuid(), 2) \g /dev/null
select t_ok((select next_on = '2027-03-31' from fin_recurring), 'y vuelve al 31 en marzo');

-- Metas
select fin_save_goal(:'room', '40000000-0000-0000-0000-000000000001', 0, '{"title":"Viaje","target":500000}') \g /dev/null
select fin_contribute('40000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000002', 1000) \g /dev/null
set request.uid = :'B';
select t_ok((select sum(amount) = 1000 from fin_contributions), 'el otro ve los aportes');
select t_err($$select suite_delete('contribution','40000000-0000-0000-0000-000000000002')$$, 'not_found', 'no se retira el aporte ajeno');

-- Calendario
select cal_save_private(:'room', '10000000-0000-0000-0000-000000000003', 1, '{"kind":"todo","title":"Dentista","category":"salud","starts_at":"2027-01-08T10:00Z","note":"secreto","shared":true}') \g /dev/null
set request.uid = :'A';
select t_ok((select count(*) = 1 from cal_events where title = 'Dentista' and note is null and who = 2), 'compartir en calendario crea la copia sin la nota');
select id as ev from cal_events \gset
select t_err(format($$select cal_set_done(%L, true)$$, :'ev'), 'not_found', 'el otro no marca la copia de un pendiente privado');
select t_err(format($$select suite_delete('event', %L)$$, :'ev'), 'not_found', 'ni la borra');
set request.uid = :'B';
select cal_save_private(:'room', '10000000-0000-0000-0000-000000000003', 2, '{"kind":"todo","title":"Dentista","category":"salud","starts_at":"2027-01-08T10:00Z"}') \g /dev/null
set request.uid = :'A';
select t_ok((select title = '' and deleted_at is not null from cal_events where id = :'ev'), 'dejar de compartir retira la copia y vacía el texto');
select cal_save(:'room', '50000000-0000-0000-0000-000000000001', 0, '{"kind":"todo","title":"Comprar pan","category":"pendientes","starts_at":"2027-01-08T10:00Z"}') \g /dev/null
set request.uid = :'B';
select t_ok((select done_by = 2 from cal_set_done('50000000-0000-0000-0000-000000000001', true)), 'cualquiera completa un pendiente común');

-- Fuera de la sala
set request.uid = :'E';
select t_ok((select count(*) from fin_shared) + (select count(*) from cal_events) + (select count(*) from fin_goals) = 0, 'alguien de otra sala no ve nada');
select t_err(format('select fin_balance(%L)', :'room'), 'not_member', 'ni consulta el saldo');

-- Identidad: cambio de teléfono con código
set request.uid = :'C';
select reclaim_seat(:'rb', 'UTC') \g /dev/null
select t_ok((select count(*) = 1 from fin_personal), 'cambiar de teléfono con el código conserva lo privado');
set request.uid = :'B';
select t_ok((select count(*) = 0 from fin_personal), 'el teléfono anterior deja de verlo');
-- Identidad: la pareja libera el asiento e intenta ocuparlo
set request.uid = :'A';
select release_seat(:'room', 2::smallint) \g /dev/null
select code as code2 from rooms where id = :'room' \gset
set request.uid = :'D';
select join_room(:'code2', 'Intruso', 'UTC') \g /dev/null
select t_ok((select count(*) from fin_personal) + (select count(*) from fin_plans) + (select count(*) from cal_private) = 0, 'liberar y ocupar el asiento del otro NO da acceso a lo privado');
select t_ok((select count(*) > 0 from fin_shared), 'pero sí a lo compartido');
select t_ok(suite_recover_private(:'room', 'NOESESTE')->>'error' = 'not_found', 'un código equivocado no recupera nada');
select t_ok(suite_recover_private(:'room', :'rb')->>'ok' = 'true', 'el código anterior devuelve lo privado');
select t_ok((select count(*) = 1 from fin_personal), 'y vuelve a verse');
-- La misma sesión liberada vuelve a entrar
set request.uid = :'A';
select release_seat(:'room', 2::smallint) \g /dev/null
select code as code3 from rooms where id = :'room' \gset
set request.uid = :'D';
select t_ok((select count(*) = 0 from fin_personal), 'con el asiento liberado no se lee nada');
select join_room(:'code3', 'Dos', 'UTC') \g /dev/null
select t_ok((select count(*) = 1 from fin_personal), 'el mismo teléfono recupera lo suyo al volver a entrar');
reset role;
select t_ok((select count(*) = 0 from pg_publication_tables where pubname = 'supabase_realtime' and tablename in ('fin_personal','fin_plans','cal_private')), 'las tablas privadas no se emiten por Realtime');
