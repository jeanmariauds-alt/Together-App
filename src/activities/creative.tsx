import { useEffect, useRef, useState } from 'react'
import { Check, Eraser, ExternalLink, ImagePlus, Link2, MapPin, PenLine, Send, X } from 'lucide-react'
import { Btn, Card, Choice, Field, IconBtn, Orb, cx } from '../ui/kit'
import { Answered, Done, Next, Options, Prompt, Score, Stage, Turn, Waiting , step } from './shared'
import { useRoom, uploadPhoto, usePhoto } from '../lib/room'
import type { Game } from '../lib/room'
import type { Slot } from '../lib/types'
import { sameAnswer, seeded, store } from '../lib/util'

/** Guarda en este teléfono la palabra secreta de la ronda, por si se recarga la página. */
const secret = {
  get: (g: Game, i: number) => store.get<string>(`w:${g.s.id}:${i}`, ''),
  set: (g: Game, i: number, w: string) => store.set(`w:${g.s.id}:${i}`, w),
}

type Seg = { x: number; y: number; d: boolean; c: number }

/**
 * Motor común de “uno sabe la palabra, el otro adivina”.
 * dibujo: lienzo compartido en tiempo real. pistas: frases escritas.
 */
export function LiveGuess({ g, mode }: { g: Game; mode: 'dibujo' | 'pistas' }) {
  const r = useRoom()
  const bank: string[] = g.cfg.items ?? []
  const rounds: number = g.cfg.rounds ?? 4
  const i: number = g.st.i ?? 0
  const giver: Slot = (i % 2 === 0 ? g.s.created_by : (g.s.created_by === 1 ? 2 : 1)) as Slot
  const mine = giver === g.me
  const result = (g.st.results ?? {})[String(i)] as { word: string; ok: boolean } | undefined
  const clues: string[] = (g.st.clues ?? {})[String(i)] ?? []
  const [word, setWord] = useState(() => secret.get(g, i))
  const [guess, setGuess] = useState('')
  const [clue, setClue] = useState('')
  const [live, setLive] = useState<string[]>([])
  const last = i >= rounds - 1

  // Elige palabra al empezar la ronda (solo en el teléfono de quien da las pistas)
  useEffect(() => {
    if (!mine || result) return setWord(secret.get(g, i))
    let w = secret.get(g, i)
    if (!w) { w = bank[Math.floor(seeded((g.cfg.seed ?? 1) + i * 977)() * bank.length)] ?? bank[0]; secret.set(g, i, w) }
    setWord(w)
  }, [i, mine, !!result]) // eslint-disable-line

  useEffect(() => { setLive([]); setGuess(''); setClue('') }, [i])
  useEffect(() => r.on('guess', (p) => setLive((l) => [...l.slice(-6), String(p?.text ?? '')])), [r, i])

  const points: Record<Slot, number> = { 1: 0, 2: 0 }
  for (let n = 0; n < rounds; n++) {
    const res = (g.st.results ?? {})[String(n)] as { ok: boolean } | undefined
    if (res?.ok) { const gu: Slot = (n % 2 === 0 ? g.s.created_by : (g.s.created_by === 1 ? 2 : 1)) === 1 ? 2 : 1; points[gu] += 1 }
  }

  if (g.s.status === 'done') return <Done g={g}><Score g={g} points={points} title="Aciertos" /></Done>

  const close = (ok: boolean) => {
    const w = word || secret.get(g, i)
    if (ok) g.award(`res${i}`, giver === 1 ? 2 : 1, 1)
    void g.set((st) => ({ ...st, results: { ...(st.results ?? {}), [String(i)]: { word: w, ok } } }))
  }
  const advance = () => { r.emit('clear'); setLive([]); last ? void g.finish(`Aciertos: ${points[1]} y ${points[2]}`) : void step(g, i) }

  return (
    <Stage step={i} of={rounds}>
      <Turn g={g} slot={giver} verb={mode === 'dibujo' ? 'dibuja' : 'da las pistas'} />

      {result ? (
        <>
          <Card className={cx('a-flip grid justify-items-center gap-1 text-center', result.ok ? 'border-good/50' : '')}>
            <p className="font-display text-2xl font-semibold">{result.ok ? '¡Acertó!' : 'Nadie lo adivinó'}</p>
            <p className="text-soft">Era: <b className="text-ink">{result.word}</b></p>
          </Card>
          <Next onNext={advance} last={last} />
        </>
      ) : mine ? (
        <>
          <Card className="bg-accent/10 text-center"><p className="text-sm text-soft">Tu palabra</p><p className="font-display text-2xl font-semibold">{word || '…'}</p></Card>
          {mode === 'dibujo' ? <Board drawer /> : (
            <div className="grid gap-2">
              <div className="flex gap-2">
                <input value={clue} maxLength={80} onChange={(e) => setClue(e.target.value)} placeholder="Una pista escrita"
                  className="min-h-12 flex-1 rounded-2xl border border-line bg-card px-4 outline-none focus:border-accent" />
                <IconBtn label="Enviar pista" disabled={!clue.trim() || clues.length >= 8} className="bg-accent text-on"
                  onClick={() => { void g.set((st) => ({ ...st, clues: { ...(st.clues ?? {}), [String(i)]: [...((st.clues ?? {})[String(i)] ?? []), clue.trim()].slice(0, 8) } })); setClue('') }}><Send size={18} /></IconBtn>
              </div>
              <p className="text-sm text-soft">No puedes decir la palabra ni parte de ella.</p>
            </div>
          )}
          {!!clues.length && <ul className="grid gap-1.5">{clues.map((c, n) => <li key={n} className="rounded-xl border border-line bg-card px-3 py-2 text-sm">{n + 1}. {c}</li>)}</ul>}
          {!!live.length && <Card><p className="mb-1 text-sm text-soft">Intentos de {g.youName}</p>{live.map((t, n) => <p key={n} className={cx('break-words', sameAnswer(t, word) && 'font-semibold text-good')}>{t}</p>)}</Card>}
          <div className="grid grid-cols-2 gap-2">
            <Btn onClick={() => close(true)}><Check size={18} /> Acertó</Btn>
            <Btn look="soft" onClick={() => close(false)}><X size={18} /> Pasar</Btn>
          </div>
        </>
      ) : (
        <>
          {mode === 'dibujo' ? <Board /> : clues.length ? (
            <ul className="grid gap-1.5">{clues.map((c, n) => <li key={n} className="a-fade rounded-xl border border-line bg-card px-3 py-2">{n + 1}. {c}</li>)}</ul>
          ) : <Waiting g={g} text="Pensando las pistas:" />}
          <div className="flex gap-2">
            <input value={guess} maxLength={60} onChange={(e) => setGuess(e.target.value)} placeholder="Tu intento"
              onKeyDown={(e) => { if (e.key === 'Enter' && guess.trim()) { r.emit('guess', { text: guess.trim() }); setGuess('') } }}
              className="min-h-12 flex-1 rounded-2xl border border-line bg-card px-4 outline-none focus:border-accent" />
            <IconBtn label="Enviar intento" disabled={!guess.trim()} className="bg-accent text-on" onClick={() => { r.emit('guess', { text: guess.trim() }); setGuess('') }}><Send size={18} /></IconBtn>
          </div>
          <p className="text-center text-sm text-soft">Di lo que quieras: {g.names[giver]} confirma si aciertas.</p>
        </>
      )}
    </Stage>
  )
}

/** Lienzo compartido: los trazos viajan por el canal de la sala, no por la base de datos. */
function Board({ drawer }: { drawer?: boolean }) {
  const r = useRoom()
  const ref = useRef<HTMLCanvasElement>(null)
  const all = useRef<Seg[]>([])
  const buf = useRef<Seg[]>([])
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [color, setColor] = useState(0)
  const palette = ['#f3f0ff', '#96a6ff', '#ffadc8', '#8fe0bd', '#ffd48f']

  const paint = (segs: Seg[]) => {
    const c = ref.current?.getContext('2d')
    if (!c || !ref.current) return
    const w = ref.current.width, h = ref.current.height
    c.lineCap = c.lineJoin = 'round'
    c.lineWidth = Math.max(2.5, w / 110)
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i]
      if (!s.d) { c.beginPath(); c.moveTo(s.x * w, s.y * h); continue }
      c.strokeStyle = palette[s.c] ?? palette[0]
      c.lineTo(s.x * w, s.y * h); c.stroke(); c.beginPath(); c.moveTo(s.x * w, s.y * h)
    }
  }
  const redraw = () => {
    const cv = ref.current, c = cv?.getContext('2d')
    if (!cv || !c) return
    c.clearRect(0, 0, cv.width, cv.height)
    paint(all.current)
  }

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const fit = () => {
      const rect = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1)
      cv.width = Math.round(rect.width * dpr); cv.height = Math.round(rect.height * dpr)
      redraw()
    }
    fit()
    const ro = new ResizeObserver(fit); ro.observe(cv)
    const offDraw = r.on('draw', (p) => { const s = (p?.segs ?? []) as Seg[]; all.current.push(...s); paint(s) })
    const offClear = r.on('clear', () => { all.current = []; redraw() })
    const offAsk = r.on('ask', () => { if (drawer && all.current.length) r.emit('draw', { segs: all.current }) })
    if (!drawer) r.emit('ask')
    return () => { ro.disconnect(); offDraw(); offClear(); offAsk() }
  }, [r, drawer]) // eslint-disable-line

  const push = (s: Seg) => {
    all.current.push(s); buf.current.push(s)
    if (all.current.length > 4000) all.current = all.current.slice(-4000)
    if (!timer.current) timer.current = setTimeout(() => { const b = buf.current; buf.current = []; timer.current = null; if (b.length) r.emit('draw', { segs: b }) }, 70)
  }
  const at = (e: React.PointerEvent) => {
    const rect = (e.target as HTMLElement).getBoundingClientRect()
    return { x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height }
  }

  return (
    <div className="grid gap-2">
      <canvas ref={ref} aria-label="Lienzo compartido"
        className={cx('aspect-[4/3] w-full rounded-3xl border border-line bg-[#171539]', drawer && 'cursor-crosshair touch-none')}
        onPointerDown={drawer ? (e) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); const p = at(e); const s = { ...p, d: false, c: color }; push(s); paint([s]) } : undefined}
        onPointerMove={drawer ? (e) => { if (e.buttons !== 1) return; const p = at(e); const s = { ...p, d: true, c: color }; push(s); paint([s]) } : undefined} />
      {drawer && (
        <div className="flex items-center gap-2">
          {palette.map((c, n) => (
            <button key={c} aria-label={`Color ${n + 1}`} onClick={() => setColor(n)}
              className={cx('size-10 rounded-full border-2 transition', color === n ? 'border-accent scale-110' : 'border-line')} style={{ background: c }} />
          ))}
          <IconBtn label="Borrar todo" className="ml-auto border border-line text-soft" onClick={() => { all.current = []; buf.current = []; redraw(); r.emit('clear') }}><Eraser size={18} /></IconBtn>
        </div>
      )}
    </div>
  )
}

/** Adivinar lugares: pistas, mapa real y cuatro opciones. */
export function Places({ g }: { g: Game }) {
  const items: { name: string; lat: number; lng: number; clues: string[]; options: string[] }[] = g.cfg.items ?? []
  const i: number = g.st.i ?? 0
  const k = `r${i}`
  const [shown, setShown] = useState(1)
  useEffect(() => setShown(1), [i])
  const p = items[i]
  const both = g.both(k)
  const points: Record<Slot, number> = { 1: 0, 2: 0 }
  for (let n = 0; n < items.length; n++) for (const s of [1, 2] as Slot[]) if (g.move(`r${n}`)[s] === items[n]?.name) points[s] += 1
  const last = i >= items.length - 1
  if (g.s.status === 'done') return <Done g={g}><Score g={g} points={points} title="Lugares adivinados" /></Done>
  if (!p) return null
  const mine = g.move(k)[g.me] as string | undefined
  if (both) for (const s of [1, 2] as Slot[]) if (g.move(k)[s] === p.name) g.award(k, s, 1)
  return (
    <Stage step={i} of={items.length}>
      <Card className="grid gap-2">
        <p className="flex items-center gap-2 text-sm font-semibold text-accent"><MapPin size={16} /> Pistas</p>
        {p.clues.slice(0, shown).map((c, n) => <p key={n} className="a-fade">{n + 1}. {c}</p>)}
        {shown < p.clues.length && <Btn look="soft" onClick={() => setShown((s) => s + 1)}>Otra pista</Btn>}
      </Card>
      <Options options={p.options} choice={mine} answer={both ? p.name : undefined} onPick={(v) => g.submit(k, v)} />
      {mine !== undefined && !both && <Waiting g={g} />}
      <Answered g={g} k={k} />
      {both && (
        <>
          <a href={`https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`} target="_blank" rel="noreferrer noopener"
            className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-line bg-card font-semibold">
            <ExternalLink size={16} /> Verlo en Google Maps
          </a>
          <Next onNext={() => (last ? g.finish(`Lugares: ${points[1]} y ${points[2]}`) : step(g, i))} last={last} />
        </>
      )}
    </Stage>
  )
}

/** Historia por turnos: una frase cada uno. */
export function Story({ g }: { g: Game }) {
  const r = useRoom()
  const lines: { slot: Slot; text: string }[] = g.st.lines ?? []
  const turn: Slot = lines.length === 0 ? (g.s.created_by as Slot) : (lines[lines.length - 1].slot === 1 ? 2 : 1)
  const [text, setText] = useState('')
  const [saved, setSaved] = useState(false)
  const start: string = g.cfg.start ?? ''
  if (g.s.status === 'done') {
    return (
      <Done g={g}>
        <Card className="grid gap-3">
          <PenLine className="text-accent" />
          <p className="italic text-soft">{start}</p>
          <p className="whitespace-pre-wrap leading-relaxed">{lines.map((l) => l.text).join(' ')}</p>
        </Card>
        {!saved && <Btn wide look="soft" onClick={async () => { await r.guard(r.addItem('story', { title: 'Nuestra historia', text: start + '\n\n' + lines.map((l) => l.text).join(' ') })); setSaved(true) }}>Guardar la historia</Btn>}
        {saved && <p className="text-center text-sm text-good">Guardada en Nuestras cosas.</p>}
      </Done>
    )
  }
  return (
    <div className="grid gap-4">
      <Card className="bg-accent/10"><p className="italic">{start}</p></Card>
      {!!lines.length && (
        <Card className="grid gap-2">
          {lines.map((l, n) => (
            <p key={n} className="flex items-start gap-2"><Orb slot={l.slot} name={g.names[l.slot]} size={22} /><span className="min-w-0 break-words">{l.text}</span></p>
          ))}
        </Card>
      )}
      <Turn g={g} slot={turn} verb="escribe" />
      {turn === g.me ? (
        <div className="grid gap-2">
          <textarea rows={3} value={text} maxLength={300} onChange={(e) => setText(e.target.value)} placeholder="Una o dos frases, y se la pasas."
            className="w-full resize-none rounded-2xl border border-line bg-card px-4 py-3 outline-none focus:border-accent" />
          <Btn wide disabled={!text.trim()} onClick={() => { void g.set((st) => ({ ...st, lines: [...(st.lines ?? []), { slot: g.me, text: text.trim() }] })); setText('') }}>Añadir mi frase</Btn>
        </div>
      ) : <Waiting g={g} text="Escribiendo:" />}
      {lines.length >= 4 && <Btn wide look="soft" onClick={() => g.finish('Historia escrita entre los dos')}>Terminar la historia</Btn>}
    </div>
  )
}

/** Duelo: los dos entregan algo y luego votan. */
export function Duel({ g, kind }: { g: Game; kind: 'foto' | 'enlace' }) {
  const r = useRoom()
  const items: string[] = g.cfg.items ?? []
  const i: number = g.st.i ?? 0
  const k = `r${i}`, kv = `v${i}`
  const [busy, setBusy] = useState(false)
  const [link, setLink] = useState('')
  const both = g.both(k)
  const voted = g.both(kv)
  const points: Record<Slot, number> = { 1: 0, 2: 0 }
  for (let n = 0; n < items.length; n++) for (const s of [1, 2] as Slot[]) { const v = g.move(`v${n}`)[s] as Slot | undefined; if (v) points[v] += 1 }
  const last = i >= items.length - 1
  if (g.s.status === 'done') return <Done g={g}><Score g={g} points={points} title="Votos ganados" /></Done>

  const upload = async (f: File) => {
    setBusy(true)
    try { await g.submit(k, await uploadPhoto(r.room.id, f)) } catch { r.toast('No se pudo subir esa foto.') }
    setBusy(false)
  }
  const sendLink = () => {
    const u = link.trim()
    if (!/^https?:\/\//i.test(u)) return r.toast('Pega un enlace que empiece por https://')
    void g.submit(k, u.slice(0, 500)); setLink('')
  }
  if (both && !voted) for (const s of [1, 2] as Slot[]) { const v = g.move(kv)[s] as Slot | undefined; if (v) g.award(kv, v, 1) }

  return (
    <Stage step={i} of={items.length} hint={kind === 'foto' ? 'Los dos buscan una foto. Se revelan a la vez y luego votan.' : 'Busquen una imagen en internet y peguen el enlace.'}>
      <Prompt small>{items[i]}</Prompt>
      {g.move(k)[g.me] === undefined ? (
        kind === 'foto' ? (
          <label className={cx('flex min-h-14 cursor-pointer items-center justify-center gap-3 rounded-full bg-accent px-5 font-semibold text-on', busy && 'opacity-60')}>
            <ImagePlus size={20} />{busy ? 'Subiendo…' : 'Elegir foto'}
            <input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(f) }} />
          </label>
        ) : (
          <div className="grid gap-2">
            <Field label="Enlace de la imagen" value={link} inputMode="url" onChange={(e) => setLink(e.target.value)} placeholder="https://…" />
            <Btn wide disabled={!link.trim()} onClick={sendLink}><Link2 size={18} /> Enviar</Btn>
          </div>
        )
      ) : !both ? <Waiting g={g} /> : null}

      {both && (
        <div className="grid gap-3">
          {[g.me, g.you].map((s) => <Submission key={s} g={g} slot={s} value={g.move(k)[s]} kind={kind} />)}
          {!voted ? (
            <div className="grid gap-2">
              <p className="text-soft">¿Cuál gana? Pueden votar al otro o a sí mismos, pero sean justos.</p>
              {[g.me, g.you].map((s) => (
                <Choice key={s} disabled={g.move(kv)[g.me] !== undefined} on={g.move(kv)[g.me] === s} onClick={() => g.submit(kv, s)}>
                  <span className="flex items-center gap-3"><Orb slot={s} name={g.names[s]} size={26} />{s === g.me ? 'La mía' : `La de ${g.names[s]}`}</span>
                </Choice>
              ))}
              {g.move(kv)[g.me] !== undefined && <Waiting g={g} text="Falta el voto de" />}
            </div>
          ) : <Next onNext={() => (last ? g.finish(`Votos: ${points[1]} y ${points[2]}`) : step(g, i))} last={last} />}
        </div>
      )}
      <Answered g={g} k={k} />
    </Stage>
  )
}

function Submission({ g, slot, value, kind }: { g: Game; slot: Slot; value: unknown; kind: 'foto' | 'enlace' }) {
  const url = usePhoto(kind === 'foto' ? (value as string) : null)
  return (
    <Card className="a-flip grid gap-2">
      <p className="flex items-center gap-2 text-sm font-semibold"><Orb slot={slot} name={g.names[slot]} size={24} />{slot === g.me ? 'Tú' : g.names[slot]}</p>
      {kind === 'foto' ? (url ? <img src={url} alt="" className="w-full rounded-2xl" /> : <p className="text-soft">Cargando…</p>)
        : <a href={String(value)} target="_blank" rel="noreferrer noopener" className="flex items-center gap-2 break-all text-accent underline"><ExternalLink size={14} className="shrink-0" />{String(value)}</a>}
    </Card>
  )
}
