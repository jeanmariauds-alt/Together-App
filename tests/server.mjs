/**
 * Supabase de mentira, solo para probar Together sin crear ninguna cuenta:
 * auth anónima, PostgREST por delante, tiempo real (postgres_changes, presencia,
 * broadcast con RLS) y un almacén de fotos en disco.
 */
import http from 'node:http'
import { randomUUID, createHash } from 'node:crypto'
import fs from 'node:fs'
import { WebSocketServer } from 'ws'
import pg from 'pg'
import jwt from 'jsonwebtoken'

const SECRET = 'prueba-local-de-together-con-clave-larga-123456'
const PORT = 8787, REST = 'http://127.0.0.1:3000'
const DB = { host: '127.0.0.1', port: 5433, user: 'postgres', database: 'postgres' }
const files = './files'
fs.mkdirSync(files, { recursive: true })

const pool = new pg.Pool({ ...DB, max: 8 })
const token = (sub) => jwt.sign({ sub, role: 'authenticated', aud: 'authenticated', exp: Math.floor(Date.now() / 1000) + 3600 }, SECRET)
const session = (sub) => ({ access_token: token(sub), token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: 'r-' + sub, user: { id: sub, aud: 'authenticated', role: 'authenticated', is_anonymous: true, app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() } })
const claims = (t) => { try { return jwt.verify(t, SECRET) } catch { return null } }

const body = (req) => new Promise((ok) => { const c = []; req.on('data', (d) => c.push(d)); req.on('end', () => ok(Buffer.concat(c))) })
const json = (res, code, data) => { res.writeHead(code, { 'content-type': 'application/json', 'access-control-allow-origin': '*' }); res.end(JSON.stringify(data)) }

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x')
  const p = url.pathname
  if (req.method === 'OPTIONS') { res.writeHead(204, { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': '*' }); return res.end() }

  if (p.startsWith('/auth/v1')) {
    const b = (await body(req)).toString() || '{}'
    if (p.endsWith('/signup')) return json(res, 200, session(randomUUID()))
    if (p.endsWith('/token')) { const r = JSON.parse(b).refresh_token || ''; return json(res, 200, session(r.startsWith('r-') ? r.slice(2) : randomUUID())) }
    if (p.endsWith('/user')) { const c = claims((req.headers.authorization || '').replace('Bearer ', '')); return c ? json(res, 200, session(c.sub).user) : json(res, 401, { message: 'no' }) }
    if (p.endsWith('/logout')) return json(res, 204, {})
    return json(res, 404, { message: 'no' })
  }

  if (p.startsWith('/storage/v1')) {
    const auth = claims((req.headers.authorization || '').replace('Bearer ', ''))
    // Una etiqueta <img> no manda cabeceras: la URL firmada lleva su propio permiso
    const signed = req.method === 'GET' && url.searchParams.has('token')
    if (!auth && !signed) return json(res, 401, { message: 'no auth' })
    const name = decodeURIComponent(p.replace(/^\/storage\/v1\/object\/(sign\/|authenticated\/)?/, '')).replace(/^room-photos\//, '')
    const safe = createHash('sha1').update(name).digest('hex')
    // Supabase devuelve la ruta sin el prefijo /storage/v1: el cliente lo añade
    if (p.includes('/object/sign/')) return json(res, 200, { signedURL: `/object/authenticated/room-photos/${name}?token=t` })
    if (req.method === 'POST' || req.method === 'PUT') {
      let data = await body(req)
      // En el navegador, Supabase sube las fotos como formulario: hay que sacar el archivo
      const ct = req.headers['content-type'] || ''
      if (ct.startsWith('multipart/form-data')) {
        const b = '--' + (ct.match(/boundary=(?:"([^"]+)"|([^;]+))/)?.[1] ?? ct.match(/boundary=([^;]+)/)?.[1] ?? '').trim()
        const parts = data.toString('latin1').split(b)
        const file = parts.find((x) => /content-type:\s*image\//i.test(x) || /filename=/i.test(x))
        if (file) {
          const start = file.indexOf('\r\n\r\n') + 4
          data = Buffer.from(file.slice(start).replace(/\r\n$/, ''), 'latin1')
        }
      }
      // Comprueba la política de subida igual que Supabase (RLS sobre storage.objects)
      const c = await pool.connect()
      try {
        await c.query('begin'); await c.query(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ sub: auth.sub, role: 'authenticated' })])
        await c.query('set local role authenticated')
        await c.query('insert into storage.objects(bucket_id, name) values ($1, $2)', ['room-photos', name])
        await c.query('commit')
      } catch (e) { await c.query('rollback'); c.release(); return json(res, 403, { message: 'RLS: ' + e.message }) }
      c.release()
      fs.writeFileSync(`${files}/${safe}`, data)
      return json(res, 200, { Key: 'room-photos/' + name })
    }
    if (req.method === 'GET') {
      if (!fs.existsSync(`${files}/${safe}`)) return json(res, 404, { message: 'no' })
      res.writeHead(200, { 'content-type': 'image/jpeg', 'access-control-allow-origin': '*' }); return res.end(fs.readFileSync(`${files}/${safe}`))
    }
    if (req.method === 'DELETE') { try { fs.unlinkSync(`${files}/${safe}`) } catch {} ; return json(res, 200, []) }
  }

  if (p.startsWith('/rest/v1')) {
    const target = REST + p.replace('/rest/v1', '') + url.search
    const data = ['GET', 'HEAD'].includes(req.method) ? undefined : await body(req)
    const r = await fetch(target, { method: req.method, headers: { 'content-type': req.headers['content-type'] || 'application/json', authorization: req.headers.authorization || '', accept: req.headers.accept || '*/*', prefer: req.headers.prefer || '' }, body: data })
    const out = Buffer.from(await r.arrayBuffer())
    res.writeHead(r.status, { 'content-type': r.headers.get('content-type') || 'application/json', 'access-control-allow-origin': '*', 'access-control-expose-headers': '*' })
    return res.end(out)
  }

  json(res, 404, { message: 'no' })
})

// ---------------- Tiempo real ----------------
const wss = new WebSocketServer({ server, path: '/realtime/v1/websocket' })
const rooms = new Map() // topic -> Set<ws>

// El cliente habla el protocolo Phoenix v2: cada mensaje es un arreglo [join_ref, ref, topic, event, payload]
const send = (ws, topic, event, payload, ref = null, joinRef = null) =>
  ws.readyState === 1 && ws.send(JSON.stringify([joinRef, ref, topic, event, payload]))
const peers = (topic) => rooms.get(topic) ?? new Set()

/**
 * El cliente manda los broadcast de usuario en binario (protocolo 2.0.0).
 * Se descodifica a la forma de siempre para poder repartirlos.
 */
function decodeBroadcastPush(buf) {
  if (buf.length < 7 || buf[0] !== 3) return null
  const [jl, rl, tl, el, ml, enc] = [buf[1], buf[2], buf[3], buf[4], buf[5], buf[6]]
  let o = 7
  const take = (n) => { const v = buf.slice(o, o + n).toString('utf8'); o += n; return v }
  const joinRef = take(jl) || null, ref = take(rl) || null, topic = take(tl), event = take(el)
  const meta = take(ml)
  const rest = buf.slice(o)
  const payload = enc === 1 ? JSON.parse(rest.toString('utf8') || '{}') : rest
  return [joinRef, ref, topic, 'broadcast', { type: 'broadcast', event, payload, ...(meta ? JSON.parse(meta) : {}) }]
}

/** Ejecuta la comprobación real de RLS del canal privado. */
async function mayJoin(sub, topic) {
  const c = await pool.connect()
  try {
    await c.query('begin')
    await c.query(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ sub, role: 'authenticated' })])
    await c.query(`select set_config('realtime.topic', $1, true)`, [topic])
    await c.query('set local role authenticated')
    await c.query(`insert into realtime.messages(topic, extension, payload) values ($1, 'broadcast', '{}')`, [topic])
    await c.query('rollback')
    return true
  } catch { try { await c.query('rollback') } catch {} ; return false } finally { c.release() }
}

wss.on('connection', (ws, req) => {
  const q = new URL(req.url, 'http://x').searchParams
  let sub = claims(q.get('apikey'))?.sub ?? null
  ws.topics = new Map()
  ws.on('message', async (raw, isBinary) => {
    let m
    if (isBinary) { m = decodeBroadcastPush(raw); if (!m) return }
    else { try { m = JSON.parse(raw.toString()) } catch { return } }
    const [joinRef, ref, topic, event, payload] = Array.isArray(m) ? m : [null, m.ref, m.topic, m.event, m.payload]
    if (topic === 'phoenix' && event === 'heartbeat') return send(ws, 'phoenix', 'phx_reply', { status: 'ok', response: {} }, ref, joinRef)
    if (event === 'access_token') { sub = claims(payload?.access_token)?.sub ?? sub; return }

    if (event === 'phx_join') {
      sub = claims(payload?.access_token)?.sub ?? sub
      const name = topic.replace(/^realtime:/, '')
      if (!sub || !(await mayJoin(sub, name))) return send(ws, topic, 'phx_reply', { status: 'error', response: { reason: 'unauthorized' } }, ref, joinRef)
      const pcs = (payload?.config?.postgres_changes ?? []).map((f, i) => ({ ...f, id: i + 1 }))
      ws.topics.set(topic, { key: payload?.config?.presence?.key || sub, pcs, meta: null, joinRef })
      if (!rooms.has(topic)) rooms.set(topic, new Set())
      rooms.get(topic).add(ws)
      send(ws, topic, 'phx_reply', { status: 'ok', response: { postgres_changes: pcs } }, ref, joinRef)
      const state = {}
      for (const w of peers(topic)) { const t = w.topics.get(topic); if (t?.meta) state[t.key] = { metas: [t.meta] } }
      send(ws, topic, 'presence_state', state, null, joinRef)
      return
    }
    if (event === 'phx_leave') { peers(topic).delete(ws); const t = ws.topics.get(topic); ws.topics.delete(topic); if (t?.meta) for (const w of peers(topic)) send(w, topic, 'presence_diff', { joins: {}, leaves: { [t.key]: { metas: [t.meta] } } }, null, w.topics.get(topic)?.joinRef); return send(ws, topic, 'phx_reply', { status: 'ok', response: {} }, ref, joinRef) }

    if (event === 'presence' && payload?.event === 'track') {
      const t = ws.topics.get(topic); if (!t) return
      t.meta = { phx_ref: randomUUID(), ...(payload.payload ?? {}) }
      for (const w of peers(topic)) send(w, topic, 'presence_diff', { joins: { [t.key]: { metas: [t.meta] } }, leaves: {} }, null, w.topics.get(topic)?.joinRef)
      return send(ws, topic, 'phx_reply', { status: 'ok', response: {} }, ref, joinRef)
    }
    if (event === 'broadcast') {
      const name = topic.replace(/^realtime:/, '')
      if (!sub || !(await mayJoin(sub, name))) return
      for (const w of peers(topic)) if (w !== ws) send(w, topic, 'broadcast', payload, null, w.topics.get(topic)?.joinRef)
      if (ref) send(ws, topic, 'phx_reply', { status: 'ok', response: {} }, ref, joinRef)
    }
  })
  ws.on('close', () => {
    for (const [topic, t] of ws.topics) {
      peers(topic).delete(ws)
      if (t.meta) for (const w of peers(topic)) send(w, topic, 'presence_diff', { joins: {}, leaves: { [t.key]: { metas: [t.meta] } } }, null, w.topics.get(topic)?.joinRef)
    }
  })
})

// Cambios de la base -> postgres_changes (en Supabase esto viene del WAL)
const listener = new pg.Client(DB)
await listener.connect()
await listener.query('listen tg_changes')
listener.on('notification', (n) => {
  const c = JSON.parse(n.payload)
  const roomId = c.room_id
  const topic = `realtime:room:${roomId}`
  for (const ws of peers(topic)) {
    const t = ws.topics.get(topic)
    if (!t) continue
    const ids = t.pcs.filter((f) => (f.table === c.table || f.table === '*') && (f.event === '*' || f.event === c.type)).map((f) => f.id)
    if (!ids.length) continue
    send(ws, topic, 'postgres_changes', {
      ids,
      data: { schema: 'public', table: c.table, commit_timestamp: new Date().toISOString(), type: c.type, columns: [], errors: null, record: c.type === 'DELETE' ? {} : c.record, old_record: c.type === 'DELETE' ? c.record : {} },
    })
  }
})

server.listen(PORT, () => console.log('harness en http://127.0.0.1:' + PORT))
