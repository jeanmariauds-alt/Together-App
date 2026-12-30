const B = 'http://127.0.0.1:8787'
const anon = async () => (await (await fetch(B + '/auth/v1/signup', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })).json()).access_token
const rpc = async (t, fn, args) => {
  const r = await fetch(`${B}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + t }, body: JSON.stringify(args) })
  return { status: r.status, data: await r.json().catch(() => null) }
}
const get = async (t, path) => { const r = await fetch(`${B}/rest/v1/${path}`, { headers: { authorization: 'Bearer ' + t } }); return { status: r.status, data: await r.json().catch(() => null) } }
const ok = (c, m) => console.log(c ? '  OK  ' + m : '  FALLA  ' + m)

const a = await anon(), b = await anon(), c = await anon()
const room = await rpc(a, 'create_room', { p_name: 'Ana', p_tz: 'America/Toronto' })
const id = room.data.room_id
ok(!!id, 'crear sala')
const code = (await get(a, `rooms?select=code&id=eq.${id}`)).data[0].code
ok(!!code, 'código visible para quien está dentro: ' + code)
ok((await get(b, `rooms?select=code&id=eq.${id}`)).data.length === 0, 'un extraño NO ve la sala (RLS)')
const j = await rpc(b, 'join_room', { p_code: code.toLowerCase(), p_name: 'Luis', p_tz: 'Europe/Madrid' })
ok(j.data.room_id === id, 'entrar con el código (en minúsculas también)')
ok((await rpc(c, 'join_room', { p_code: code, p_name: 'Intruso', p_tz: 'UTC' })).data.error === 'room_full', 'tercera persona rechazada')
ok((await get(c, `members?select=name&room_id=eq.${id}`)).data.length === 0, 'un extraño NO ve a los miembros')

const s = await rpc(a, 'start_session', { p_room: id, p_kind: 'deck', p_title: 'Preguntas', p_config: { mode: 'responder', items: ['x'] }, p_state: { i: 0 }, p_parent: null })
const sid = s.data[0].id
ok(!!sid, 'empezar actividad')
await rpc(a, 'submit_move', { p_session: sid, p_key: 'r0', p_value: 'respuesta de Ana' })
ok((await get(b, `moves?select=value&session_id=eq.${sid}`)).data.length === 0, 'la respuesta de Ana queda oculta hasta que Luis responda')
ok((await get(a, `moves?select=value&session_id=eq.${sid}`)).data.length === 1, 'Ana sí ve la suya')
await rpc(b, 'submit_move', { p_session: sid, p_key: 'r0', p_value: 'respuesta de Luis' })
ok((await get(b, `moves?select=value,slot&session_id=eq.${sid}`)).data.length === 2, 'al responder los dos, se revelan ambas')

const v1 = (await get(a, `sessions?select=version&id=eq.${sid}`)).data[0].version
const u1 = await rpc(a, 'update_session', { p_session: sid, p_version: v1, p_state: { i: 1 } })
const u2 = await rpc(b, 'update_session', { p_session: sid, p_version: v1, p_state: { i: 99 } })
ok(u1.data.length === 1 && u2.data.length === 0, 'dos cambios a la vez: solo gana el primero')

await rpc(a, 'award', { p_session: sid, p_key: 'r0', p_slot: 1, p_points: 3 })
await rpc(b, 'award', { p_session: sid, p_key: 'r0', p_slot: 1, p_points: 3 })
ok((await get(a, `members?select=points&room_id=eq.${id}&slot=eq.1`)).data[0].points === 3, 'los puntos no se duplican aunque lo pidan los dos')

const future = new Date(Date.now() + 864e5).toISOString()
await fetch(`${B}/rest/v1/items`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + a }, body: JSON.stringify({ room_id: id, kind: 'letter', slot: 1, body: { text: 'te quiero' }, unlock_at: future }) })
ok((await get(b, `items?select=body&room_id=eq.${id}&kind=eq.letter`)).data.length === 0, 'carta sellada: Luis no puede leerla antes de la fecha')
ok((await get(a, `items?select=body&room_id=eq.${id}&kind=eq.letter`)).data.length === 1, 'quien la escribió sí la ve')
ok((await rpc(b, 'sealed_items', { p_room: id })).data.length === 1, 'pero sí sabe que existe y cuándo se abre')
const past = new Date(Date.now() - 1000).toISOString()
await fetch(`${B}/rest/v1/items`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + a }, body: JSON.stringify({ room_id: id, kind: 'capsule', slot: 1, body: { text: 'abierta' }, unlock_at: past }) })
ok((await get(b, `items?select=body&kind=eq.capsule&room_id=eq.${id}`)).data.length === 1, 'cápsula ya vencida: se abre sola')

const bad = await fetch(`${B}/rest/v1/messages`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + b }, body: JSON.stringify({ room_id: id, slot: 1, body: 'me hago pasar por Ana' }) })
ok(bad.status >= 400, 'no se puede escribir en el chat haciéndose pasar por la otra persona')
const rec = await rpc(a, 'my_recovery_code', { p_room: id })
ok(typeof rec.data === 'string' && rec.data.length === 16, 'código de recuperación')
const d = await anon()
ok((await rpc(d, 'reclaim_seat', { p_recovery: rec.data, p_tz: 'UTC' })).data.room_id === id, 'recuperar el lugar desde otro teléfono')
ok((await get(a, `rooms?select=code&id=eq.${id}`)).data.length === 0, 'el teléfono viejo pierde el acceso')
console.log('\nsala de prueba:', id, 'código:', code)
