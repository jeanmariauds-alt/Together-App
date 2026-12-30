import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { RealtimeChannel } from '@supabase/supabase-js'
import { ensureUser, explain, rpc, sb } from './supabase'
import { other, type Item, type ItemKind, type Json, type Member, type Message, type Room, type Sealed, type Session, type Slot } from './types'
import { newSeed, store, type Memoria } from './util'
import { ponerCaras } from './caras'

export type Status = 'connecting' | 'online' | 'offline'
type Listener = (payload: Json) => void

export interface RoomApi {
  room: Room; me: Member; partner: Member | null; names: Record<Slot, string>
  online: Record<Slot, boolean>; status: Status
  messages: Message[]; items: Item[]; sealed: Sealed[]; sessions: Record<string, Session>
  now: () => number
  patchRoom: (p: Partial<Pick<Room, 'name' | 'timer' | 'music'>>) => Promise<void>
  patchMe: (p: { name?: string; favorites?: string[]; tz?: string }) => Promise<void>
  sendMessage: (body: string) => Promise<void>
  addItem: (kind: ItemKind, body: Json, unlockAt?: string) => Promise<void>
  editItem: (id: string, body: Json) => Promise<void>
  deleteItem: (id: string) => Promise<void>
  start: (kind: string, title: string, config: Json, state: Json, parent?: string) => Promise<Session>
  /** Lo que ya jugaron los dos, para no repetir preguntas. */
  mem: Memoria
  /** Otra ronda: si el otro ya la empezó, entra en la suya en vez de abrir otra. */
  replay: (from: string, kind: string, title: string, config: Json, state: Json) => Promise<Session>
  loadSession: (id: string) => Promise<void>
  putSession: (s: Session) => void
  emit: (event: string, payload?: Json) => void
  on: (event: string, cb: Listener) => () => void
  toast: (text: string) => void
  guard: <T>(p: Promise<T>) => Promise<T | undefined>
  /** Qué ha pasado desde la última vez que este teléfono miró. */
  news: News
  clearNews: () => void
}

export interface News { since: number; messages: number; activities: string[]; items: string[]; opened: { id: string; title: string }[]; any: boolean }

const Ctx = createContext<RoomApi | null>(null)
export const useRoom = () => { const c = useContext(Ctx); if (!c) throw new Error('fuera de la sala'); return c }

const TABLES = ['rooms', 'members', 'sessions', 'messages', 'items'] as const

export function RoomProvider({ roomId, toast, onLost, fallback, children }: {
  roomId: string; toast: (t: string) => void; onLost: () => void; fallback: (error: string | null, retry: () => void) => ReactNode; children: ReactNode
}) {
  const [room, setRoom] = useState<Room | null>(null)
  const [members, setMembers] = useState<Member[]>([])
  const [uid, setUid] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [items, setItems] = useState<Item[]>([])
  const [sealed, setSealed] = useState<Sealed[]>([])
  const [sessions, setSessions] = useState<Record<string, Session>>({})
  const [online, setOnline] = useState<Record<Slot, boolean>>({ 1: false, 2: false })
  const [status, setStatus] = useState<Status>('connecting')
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [visit, setVisit] = useState(() => store.get<number>('visit:' + roomId, Date.now()))
  const offset = useRef(0)
  const channel = useRef<RealtimeChannel | null>(null)
  const listeners = useRef(new Map<string, Set<Listener>>())
  const active = useRef<string | null>(null)
  const known = useRef<Record<string, Session>>({})

  const putSession = useCallback((s: Session) => {
    const old = known.current[s.id]
    if (old && old.version > s.version) return
    known.current = { ...known.current, [s.id]: s }
    setSessions(known.current)
  }, [])

  const loadSession = useCallback(async (id: string) => {
    const { data } = await sb.from('sessions').select('*').eq('id', id).maybeSingle()
    if (data) putSession(data as Session)
  }, [putSession])

  const loadItems = useCallback(async () => {
    const [a, b] = await Promise.all([
      sb.from('items').select('id,kind,slot,body,unlock_at,created_at').eq('room_id', roomId).is('deleted_at', null).order('created_at', { ascending: false }).limit(500),
      sb.rpc('sealed_items', { p_room: roomId }),
    ])
    if (a.data) setItems(a.data as Item[])
    if (b.data) setSealed(b.data as Sealed[])
  }, [roomId])

  const loadAll = useCallback(async () => {
    const [r, m, msg] = await Promise.all([
      sb.from('rooms').select('id,code,name,active_session,timer,music').eq('id', roomId).maybeSingle(),
      sb.from('members').select('*').eq('room_id', roomId),
      sb.from('messages').select('id,slot,body,created_at').eq('room_id', roomId).order('id', { ascending: false }).limit(150),
      loadItems(),
    ])
    if (r.error) throw r.error
    if (!r.data) return false
    setRoom(r.data as Room)
    active.current = r.data.active_session
    if (m.data) setMembers(m.data as Member[])
    if (msg.data) setMessages((msg.data as Message[]).reverse())
    // vuelve a pedir toda partida que este teléfono ya tenía abierta
    const ids = new Set([...Object.keys(known.current).slice(-4), ...(r.data.active_session ? [r.data.active_session as string] : [])])
    await Promise.all([...ids].map(loadSession))
    return true
  }, [roomId, loadItems, loadSession])

  // Primera carga
  useEffect(() => {
    let alive = true
    setError(null)
    ;(async () => {
      try {
        await ensureUser()
        const { data } = await sb.auth.getSession()
        const t0 = Date.now()
        const [ok, now] = await Promise.all([loadAll(), rpc<number>('server_now')])
        if (!alive) return
        if (!ok) return onLost()
        offset.current = now - (t0 + Date.now()) / 2
        setUid(data.session?.user.id ?? '')
      } catch (e) { if (alive) setError(explain(e)) }
    })()
    return () => { alive = false }
  }, [roomId, attempt]) // eslint-disable-line

  const me = members.find((m) => m.user_id && m.user_id === uid) ?? null
  const mySlot = me?.slot

  // Canal en tiempo real: cambios de la base, presencia y mensajes efímeros
  useEffect(() => {
    if (!mySlot) return
    let stopped = false
    let retry: ReturnType<typeof setTimeout> | undefined
    let tries = 0

    const connect = async () => {
      if (stopped) return
      const old = channel.current
      channel.current = null
      // Sin await: con la red caída, cerrar el canal viejo puede tardar mucho y bloquearía la reconexión
      if (old) { try { old.unsubscribe() } catch { /* ya estaba cerrado */ } void sb.removeChannel(old).catch(() => {}) }
      if (!sb.realtime.isConnected()) { try { sb.realtime.connect() } catch { /* lo reintenta solo */ } }
      setStatus(navigator.onLine === false ? 'offline' : 'connecting')
      const ch = sb.channel('room:' + roomId, { config: { private: true, presence: { key: String(mySlot) }, broadcast: { self: false } } })
      for (const table of TABLES) {
        ch.on('postgres_changes', { event: '*', schema: 'public', table, filter: `${table === 'rooms' ? 'id' : 'room_id'}=eq.${roomId}` }, (p) => {
          const row = p.new as Json
          if (!row || !Object.keys(row).length) return
          if (table === 'rooms') {
            if (row.active_session) { active.current = row.active_session; if (!known.current[row.active_session]) void loadSession(row.active_session) } else active.current = null
            setRoom((r) => ({ ...(r as Room), id: row.id, code: row.code, name: row.name, active_session: row.active_session, timer: row.timer, music: row.music, seen: (row.seen ?? (r as Room)?.seen) as Room['seen'] }))
          } else if (table === 'members') setMembers((l) => [...l.filter((x) => x.slot !== row.slot), row])
          else if (table === 'sessions') {
            // Postgres omite columnas grandes sin cambios: en ese caso se vuelve a pedir la fila
            if (row.state && row.config && row.marks) putSession(row)
            else if (known.current[row.id] || active.current === row.id) void loadSession(row.id)
          } else if (table === 'messages') setMessages((l) => (l.some((x) => x.id === row.id) ? l : [...l, row].sort((a, b) => a.id - b.id).slice(-300)))
          else void loadItems()
        })
      }
      ch.on('presence', { event: 'sync' }, () => {
        const st = ch.presenceState()
        setOnline({ 1: !!st['1']?.length, 2: !!st['2']?.length })
      })
      ch.on('broadcast', { event: '*' }, (m) => {
        if (m.event === 'items') void loadItems()
        listeners.current.get(m.event)?.forEach((cb) => cb(m.payload))
      })
      channel.current = ch
      ch.subscribe((s) => {
        if (stopped || channel.current !== ch) return
        if (s === 'SUBSCRIBED') {
          tries = 0
          setStatus('online')
          void ch.track({ at: Date.now() })
          void loadAll().then((ok) => { if (!ok && !stopped) onLost() }).catch(() => {}) // recupera lo ocurrido durante la desconexión
        } else {
          setStatus(navigator.onLine === false ? 'offline' : 'connecting')
          setOnline({ 1: false, 2: false })
          clearTimeout(retry)
          retry = setTimeout(connect, Math.min(700 * 2 ** tries++, 8000))
        }
      })
    }
    void connect()

    const wake = () => {
      if (document.visibilityState !== 'visible') return
      if (channel.current?.state !== 'joined') { clearTimeout(retry); tries = 0; void connect(); return }
      // El canal seguía vivo: se vuelve a marcar presencia y se recupera lo perdido
      setStatus('online')
      void channel.current.track({ at: Date.now() }).catch(() => {})
      void loadAll().catch(() => {})
    }
    // La red vuelve antes que el aviso del navegador: se comprueba cada pocos segundos mientras no haya canal
    const watchdog = setInterval(() => {
      if (stopped || document.visibilityState !== 'visible') return
      if (channel.current?.state !== 'joined') { if (navigator.onLine !== false) { clearTimeout(retry); void connect() } }
      else setStatus((st) => (st === 'online' ? st : 'online'))
    }, 5000)
    const off = () => setStatus('offline')
    document.addEventListener('visibilitychange', wake)
    window.addEventListener('online', wake)
    window.addEventListener('offline', off)
    window.addEventListener('pageshow', wake)
    // Red de seguridad por si se perdió algún aviso
    const poll = setInterval(() => { if (document.visibilityState === 'visible' && active.current) void loadSession(active.current) }, 20000)
    // «Estuvo por aquí hace un rato»
    const beat = () => { if (document.visibilityState === 'visible') void rpc('touch', { p_room: roomId }).catch(() => {}) }
    beat()
    const touch = setInterval(beat, 120000)
    return () => {
      stopped = true
      clearTimeout(retry); clearInterval(poll); clearInterval(watchdog); clearInterval(touch)
      document.removeEventListener('visibilitychange', wake)
      window.removeEventListener('online', wake); window.removeEventListener('offline', off); window.removeEventListener('pageshow', wake)
      if (channel.current) void sb.removeChannel(channel.current)
      channel.current = null
    }
  }, [roomId, mySlot]) // eslint-disable-line

  // Mantiene la zona horaria al día (viajes) para mostrar la hora de cada uno
  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (me && tz && me.tz !== tz) void rpc('update_me', { p_room: roomId, p_patch: { tz } }).catch(() => {})
  }, [me?.tz, mySlot]) // eslint-disable-line

  const now = useCallback(() => Date.now() + offset.current, [])
  const emit = useCallback((event: string, payload: Json = {}) => { void channel.current?.send({ type: 'broadcast', event, payload }) }, [])
  const on = useCallback((event: string, cb: Listener) => {
    const m = listeners.current
    if (!m.has(event)) m.set(event, new Set())
    m.get(event)!.add(cb)
    return () => { m.get(event)?.delete(cb) }
  }, [])
  const guard = useCallback(async <T,>(p: Promise<T>) => { try { return await p } catch (e) { toast(explain(e)); return undefined } }, [toast])

  // Al salir o esconder la app se marca la hora: lo de después será «nuevo» la próxima vez
  useEffect(() => {
    const mark = () => { if (document.visibilityState === 'hidden') store.set('visit:' + roomId, Date.now()) }
    document.addEventListener('visibilitychange', mark)
    return () => { document.removeEventListener('visibilitychange', mark); store.set('visit:' + roomId, Date.now()) }
  }, [roomId])

  const api = useMemo<RoomApi | null>(() => {
    if (!room || !me) return null
    const partner = members.find((m) => m.slot === other(me.slot) && m.user_id) ?? null
    const you = other(me.slot)
    const t = (d: string) => new Date(d).getTime()
    const kinds: Record<string, string> = { memory: 'guardó un recuerdo', dream: 'añadió un sueño', date: 'apuntó una fecha', question: 'escribió una pregunta nueva', plan: 'guardó un plan', story: 'guardó una historia', letter: 'te dejó una carta sellada', capsule: 'añadió algo a la cápsula' }
    const opened = items.filter((i) => (i.kind === 'letter' || i.kind === 'capsule') && i.unlock_at && t(i.unlock_at) > visit && t(i.unlock_at) <= Date.now())
      .map((i) => ({ id: i.id, title: (i.body?.title as string) || (i.kind === 'letter' ? 'Una carta' : 'La cápsula del tiempo') }))
    const news: News = {
      since: visit,
      messages: messages.filter((m) => m.slot === you && t(m.created_at) > visit).length,
      activities: [...new Set(Object.values(sessions).filter((x) => !x.parent_id && x.created_by === you && t(x.created_at) > visit).map((x) => x.title))].slice(0, 3),
      items: [...new Set(items.filter((i) => i.slot === you && t(i.created_at) > visit && kinds[i.kind]).map((i) => kinds[i.kind]))].slice(0, 3),
      opened,
      any: false,
    }
    news.any = news.messages > 0 || !!news.activities.length || !!news.items.length || !!opened.length
    const nameOf = (s: Slot) => members.find((m) => m.slot === s && m.user_id)?.name ?? 'Tu pareja'
    // Los avatares se dejan donde el kit de piezas pueda leerlos
    ponerCaras({ 1: members.find((m) => m.slot === 1)?.avatar, 2: members.find((m) => m.slot === 2)?.avatar })
    const fail = (e: unknown) => { if (e) throw e }
    return {
      room, me, partner, names: { 1: nameOf(1), 2: nameOf(2) }, online: { ...online, [me.slot]: status === 'online' }, status, messages, items, sealed, sessions,
      now, emit, on, toast, guard, putSession, loadSession, news,
      clearNews: () => { const t2 = Date.now(); store.set('visit:' + room.id, t2); setVisit(t2) },
      patchRoom: async (p) => { await rpc('update_room', { p_room: room.id, p_patch: p }); setRoom((r) => (r ? { ...r, ...p } : r)) },
      patchMe: async (p) => { await rpc('update_me', { p_room: room.id, p_patch: p }); setMembers((l) => l.map((m) => (m.slot === me.slot ? { ...m, ...p } : m))) },
      sendMessage: async (body) => { const { error } = await sb.from('messages').insert({ room_id: room.id, slot: me.slot, body: body.slice(0, 2000) }); fail(error) },
      addItem: async (kind, body, unlockAt) => {
        const { error } = await sb.from('items').insert({ room_id: room.id, kind, slot: me.slot, body, unlock_at: unlockAt ?? null })
        fail(error); emit('items'); await loadItems()
      },
      editItem: async (id, body) => { const { error } = await sb.from('items').update({ body, updated_at: new Date().toISOString() }).eq('id', id); fail(error); await loadItems() },
      deleteItem: async (id) => { await rpc('delete_item', { p_item: id }); emit('items'); await loadItems() },
      start: async (kind, title, config, state, parent) => {
        const [s] = await rpc<Session[]>('start_session', { p_room: room.id, p_kind: kind, p_title: title, p_config: config, p_state: state, p_parent: parent ?? null })
        putSession(s)
        if (!parent) { active.current = s.id; setRoom((r) => (r ? { ...r, active_session: s.id } : r)) }
        return s
      },
      mem: {
        seen: (room.seen ?? {}) as Record<string, string[]>,
        remember: (bank, ids) => {
          setRoom((x) => {
            if (!x) return x
            const prev = ((x.seen ?? {}) as Record<string, string[]>)[bank] ?? []
            return { ...x, seen: { ...(x.seen ?? {}), [bank]: [...prev, ...ids].slice(-300) } }
          })
          void rpc('remember', { p_room: room.id, p_bank: bank, p_ids: ids }).catch(() => {})
        },
      },
      replay: async (from, kind, title, config, state) => {
        const [s] = await rpc<Session[]>('replay_session', { p_from: from, p_kind: kind, p_title: title, p_config: config, p_state: state })
        putSession(s)
        if (!s.parent_id) { active.current = s.id; setRoom((r) => (r ? { ...r, active_session: s.id } : r)) }
        return s
      },
    }
  }, [room, me, members, online, status, messages, items, sealed, sessions, visit, now, emit, on, toast, guard, putSession, loadSession, loadItems])

  if (!api) return <>{fallback(error, () => setAttempt((n) => n + 1))}</>
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

// ---------------------------------------------------------------------------
// Partida: estado compartido + jugadas secretas
// ---------------------------------------------------------------------------
export interface Game {
  s: Session; cfg: Json; st: Json; me: Slot; you: Slot; names: Record<Slot, string>; youName: string
  /** Cambia el estado compartido. Si tu pareja lo cambió a la vez, se reaplica sobre lo nuevo. */
  set: (fn: (st: Json) => Json) => Promise<void>
  /** Envía una jugada secreta; no se puede cambiar. */
  submit: (key: string, value: Json) => Promise<void>
  /** Jugadas visibles para una clave. La de tu pareja solo aparece después de la tuya. */
  move: (key: string) => Partial<Record<Slot, Json>>
  moved: (key: string, slot: Slot) => boolean
  both: (key: string) => boolean
  award: (key: string, slot: Slot, points: number) => void
  finish: (summary: string) => Promise<void>
  onDone?: (summary: string) => void
}

export function useGame(id: string | null, onDone?: (summary: string) => void): Game | null {
  const r = useRoom()
  const s = id ? r.sessions[id] : undefined
  const [moves, setMoves] = useState<Record<string, Partial<Record<Slot, Json>>>>({})
  const latest = useRef(s)
  latest.current = s
  const awarded = useRef(new Set<string>())

  useEffect(() => { if (id && !s) void r.loadSession(id) }, [id, !s]) // eslint-disable-line
  useEffect(() => { setMoves({}); awarded.current.clear() }, [id])

  const marksKey = s ? JSON.stringify(s.marks) : ''
  useEffect(() => {
    if (!id || !marksKey || marksKey === '{}') return
    let alive = true
    const load = (tries: number) => {
      void sb.from('moves').select('key,slot,value').eq('session_id', id).then(({ data, error }) => {
        if (!alive) return
        if (error || !data) { if (tries) setTimeout(() => alive && load(tries - 1), 1200); return }
        const next: Record<string, Partial<Record<Slot, Json>>> = {}
        for (const m of data as { key: string; slot: Slot; value: Json }[]) (next[m.key] ??= {})[m.slot] = m.value
        setMoves(next)
      })
    }
    load(4)
    return () => { alive = false }
  }, [id, marksKey])

  if (!s) return null
  const me = r.me.slot, you = other(me)
  return {
    s, cfg: s.config, st: s.state, me, you, names: r.names, youName: r.names[you],
    set: async (fn) => {
      await r.guard((async () => {
        for (let i = 0; i < 6; i++) {
          const cur = latest.current!
          if (cur.status !== 'active') return
          const next = fn(cur.state)
          if (next === cur.state) return
          const rows = await rpc<Session[]>('update_session', { p_session: s.id, p_version: cur.version, p_state: next })
          if (rows.length) { latest.current = rows[0]; r.putSession(rows[0]); return }
          const { data } = await sb.from('sessions').select('*').eq('id', s.id).single()
          if (data) { latest.current = data as Session; r.putSession(data as Session) }
        }
      })())
    },
    submit: async (key, value) => {
      setMoves((m) => (m[key]?.[me] ? m : { ...m, [key]: { ...m[key], [me]: value } }))
      try {
        const rows = await rpc<Session[]>('submit_move', { p_session: s.id, p_key: key, p_value: value })
        if (rows[0]) r.putSession(rows[0])
      } catch (e) {
        setMoves((m) => { const c = { ...m[key] }; delete c[me]; return { ...m, [key]: c } })
        r.toast(explain(e))
      }
    },
    move: (key) => moves[key] ?? {},
    moved: (key, slot) => !!s.marks[key]?.includes(slot) || (slot === me && moves[key]?.[me] !== undefined),
    both: (key) => moves[key]?.[1] !== undefined && moves[key]?.[2] !== undefined,
    award: (key, slot, points) => {
      const k = `${key}:${slot}`
      if (points <= 0 || awarded.current.has(k)) return
      awarded.current.add(k)
      void rpc('award', { p_session: s.id, p_key: key, p_slot: slot, p_points: Math.min(points, 50) }).catch(() => awarded.current.delete(k))
    },
    // Termina la partida y deja el resultado en pantalla; salir es cosa del botón
    finish: async (summary) => { await r.guard(rpc('end_session', { p_session: s.id, p_summary: summary })) },
    onDone,
  }
}

// ---------------------------------------------------------------------------
// Fotos: se comprimen en el teléfono antes de subir (≈150-300 KB)
// ---------------------------------------------------------------------------
export async function uploadPhoto(roomId: string, file: File): Promise<string> {
  const img = await new Promise<HTMLImageElement>((ok, no) => {
    const i = new Image(); const u = URL.createObjectURL(file)
    i.onload = () => { URL.revokeObjectURL(u); ok(i) }
    i.onerror = () => { URL.revokeObjectURL(u); no(new Error('bad_image')) }
    i.src = u
  })
  const canvas = document.createElement('canvas')
  let side = 1280, blob: Blob | null = null
  for (const q of [0.8, 0.65, 0.5]) {
    const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight))
    canvas.width = Math.round(img.naturalWidth * k); canvas.height = Math.round(img.naturalHeight * k)
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
    blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/jpeg', q))
    if (blob && blob.size < 900_000) break
    side = 960
  }
  canvas.width = canvas.height = 0
  if (!blob) throw new Error('bad_image')
  const path = `${roomId}/${crypto.randomUUID?.() ?? Date.now() + '-' + newSeed()}.jpg`
  const { error } = await sb.storage.from('room-photos').upload(path, blob, { contentType: 'image/jpeg', cacheControl: '86400' })
  if (error) throw error
  return path
}
const signed = new Map<string, { url: string; until: number }>()
export function usePhoto(path?: string | null) {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    if (!path) return setUrl(null)
    const c = signed.get(path)
    if (c && c.until > Date.now()) return setUrl(c.url)
    let alive = true
    void sb.storage.from('room-photos').createSignedUrl(path, 3600).then(({ data }) => {
      if (data) { signed.set(path, { url: data.signedUrl, until: Date.now() + 3300_000 }); if (alive) setUrl(data.signedUrl) }
    })
    return () => { alive = false }
  }, [path])
  return url
}
export const removePhoto = (path: string) => sb.storage.from('room-photos').remove([path])

export const myRooms = {
  list: () => store.get<{ id: string; name: string; mine: string }[]>('rooms', []),
  add: (r: { id: string; name: string; mine: string }) => store.set('rooms', [r, ...myRooms.list().filter((x) => x.id !== r.id)].slice(0, 10)),
  remove: (id: string) => store.set('rooms', myRooms.list().filter((x) => x.id !== id)),
}
