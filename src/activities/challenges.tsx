import { useEffect, useMemo, useRef, useState } from 'react'
import { Camera, Cat, Coffee, Flower2, Gift, Hand, Heart, Key, Lightbulb, Moon, Music, Plane, Scissors, Star, Umbrella, Zap } from 'lucide-react'
import { Btn, Card, Orb, cx, useTick } from '../ui/kit'
import { Answered, Countdown, Done, Next, Options, Prompt, Score, Stage, Turn, Waiting, sortedOptions , step } from './shared'
import { useRoom } from '../lib/room'
import type { Game } from '../lib/room'
import type { Slot } from '../lib/types'
import { sameAnswer, seeded } from '../lib/util'
import { feel } from '../lib/feel'

/** Piedra, papel o tijera al mejor de varias rondas. */
export function RPS({ g }: { g: Game }) {
  const rounds: number = g.cfg.rounds ?? 5
  const i: number = g.st.i ?? 0
  const k = `r${i}`
  const opts = [{ v: 'piedra', I: Hand, t: 'Piedra' }, { v: 'papel', I: Star, t: 'Papel' }, { v: 'tijera', I: Scissors, t: 'Tijera' }]
  const beats: Record<string, string> = { piedra: 'tijera', papel: 'piedra', tijera: 'papel' }
  const points: Record<Slot, number> = { 1: 0, 2: 0 }
  for (let n = 0; n < rounds; n++) {
    const a = g.move(`r${n}`)[1] as string, b = g.move(`r${n}`)[2] as string
    if (a && b && a !== b) points[beats[a] === b ? 1 : 2] += 1
  }
  const last = i >= rounds - 1
  if (g.s.status === 'done') return <Done g={g}><Score g={g} points={points} /></Done>
  const mine = g.move(k)[g.me] as string | undefined
  const both = g.both(k)
  if (both) { const a = g.move(k)[1] as string, b = g.move(k)[2] as string; if (a !== b) g.award(k, beats[a] === b ? 1 : 2, 1) }
  const gane = both && beats[g.move(k)[g.me] as string] === g.move(k)[g.you]
  useEffect(() => { if (both) (gane ? feel.ok : feel.fail)() }, [both]) // eslint-disable-line
  return (
    <Stage step={i} of={rounds}>
      <div className="flex justify-center gap-6 py-2">
        {[g.me, g.you].map((s) => (
          <div key={s} className="grid justify-items-center gap-1">
            <Orb slot={s} name={g.names[s]} size={44} dim={!g.moved(k, s)} />
            <span className="font-display text-2xl font-bold">{points[s]}</span>
          </div>
        ))}
      </div>
      {both ? (
        <Card className="a-pop grid justify-items-center gap-2 text-center">
          <p className="font-display text-2xl font-semibold">{g.move(k)[1] === g.move(k)[2] ? 'Empate' : (beats[g.move(k)[g.me] as string] === g.move(k)[g.you] ? '¡Ganaste!' : `Gana ${g.youName}`)}</p>
          <p className="text-soft">Tú: {String(g.move(k)[g.me])} · {g.youName}: {String(g.move(k)[g.you])}</p>
        </Card>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {opts.map(({ v, I, t }) => (
            <button key={v} disabled={mine !== undefined} onClick={() => g.submit(k, v)}
              className={cx('grid min-h-28 place-items-center gap-2 rounded-3xl border transition active:scale-95 disabled:opacity-40', mine === v ? 'border-accent bg-accent/20' : 'border-line bg-card')}>
              <I size={28} className="text-accent" /><span className="text-sm font-medium">{t}</span>
            </button>
          ))}
        </div>
      )}
      {mine !== undefined && !both && <Waiting g={g} />}
      {both && <Next onNext={() => (last ? g.finish(`${points[1]} a ${points[2]}`) : step(g, i))} last={last} />}
    </Stage>
  )
}

/** Trivia y cultura general. Con velocidad, el más rápido en acertar se lleva el punto extra. */
export function Quiz({ g, speed }: { g: Game; speed?: boolean }) {
  const r = useRoom()
  const qs: { c: string; q: string; o: string[] }[] = g.cfg.items ?? []
  const i: number = g.st.i ?? 0
  const k = `r${i}`
  const startedAt: number | undefined = (g.st.at ?? {})[String(i)]
  const q = qs[i]
  const shuffled = useMemo(() => (q ? sortedOptions(q, (g.cfg.seed ?? 1) + i * 31) : []), [q, g.cfg.seed, i])
  const answer = q?.o[0]
  const both = g.both(k)
  const last = i >= qs.length - 1

  useEffect(() => { if (speed && q && !startedAt && g.s.status === 'active') void g.set((st) => ({ ...st, at: { ...(st.at ?? {}), [String(i)]: r.now() + 1200 } })) }, [i, !!startedAt]) // eslint-disable-line
  // Sin esto la pantalla se quedaría en “Preparados”: nada más la haría volver a dibujarse
  useTick(200, !!speed && (!startedAt || startedAt > r.now()))

  const points: Record<Slot, number> = { 1: 0, 2: 0 }
  for (let n = 0; n < qs.length; n++) {
    const correct = qs[n].o[0]
    const got: Slot[] = ([1, 2] as Slot[]).filter((s) => (g.move(`r${n}`)[s] as { a?: string } | string | undefined) && ((g.move(`r${n}`)[s] as any).a ?? g.move(`r${n}`)[s]) === correct)
    for (const s of got) points[s] += 1
    if (speed && got.length === 2) {
      const t1 = (g.move(`r${n}`)[1] as any)?.t ?? 9e9, t2 = (g.move(`r${n}`)[2] as any)?.t ?? 9e9
      if (t1 !== t2) points[t1 < t2 ? 1 : 2] += 1
    } else if (speed && got.length === 1) points[got[0]] += 1
  }
  if (g.s.status === 'done') return <Done g={g}><Score g={g} points={points} title={speed ? 'Velocidad' : 'Trivia'} /></Done>
  if (!q) return null
  const raw = g.move(k)[g.me] as any
  const mine: string | undefined = raw ? (raw.a ?? raw) : undefined
  const waiting = speed && startedAt && startedAt > r.now()
  const send = (v: string) => g.submit(k, speed ? { a: v, t: Math.max(0, Math.round(r.now() - (startedAt ?? r.now()))) } : v)
  if (both) { for (const s of [1, 2] as Slot[]) { const v = g.move(k)[s] as any; if ((v?.a ?? v) === answer) g.award(k, s, 1) } }
  const acerte = both && mine === answer
  useEffect(() => { if (both) (acerte ? feel.ok : feel.fail)() }, [both]) // eslint-disable-line

  return (
    <Stage step={i} of={qs.length}>
      <p className="text-sm font-semibold text-accent">{q.c}</p>
      {waiting ? (
        <Card className="grid justify-items-center gap-2 py-8 text-center"><Zap className="a-breathe text-accent" size={28} /><p className="text-soft">Preparados…</p></Card>
      ) : (
        <>
          <Prompt small>{q.q}</Prompt>
          {speed && startedAt && mine === undefined && <p className="text-center text-sm text-soft">Responde rápido: el más veloz suma un punto extra.</p>}
          <Options options={shuffled.map((x) => x.t)} choice={mine} answer={both ? answer : undefined} onPick={send} disabled={!!waiting} />
          {speed && both && (
            <p className="text-center text-sm text-soft">
              Tú: {(g.move(k)[g.me] as any)?.t ?? '—'} ms · {g.youName}: {(g.move(k)[g.you] as any)?.t ?? '—'} ms
            </p>
          )}
          {mine !== undefined && !both && <Waiting g={g} />}
          <Answered g={g} k={k} />
          {both && <Next onNext={() => (last ? g.finish(`${points[1]} a ${points[2]}`) : step(g, i))} last={last} />}
        </>
      )}
    </Stage>
  )
}

/** Adivinanzas: juegan juntos contra el acertijo. */
export function Riddles({ g }: { g: Game }) {
  const items: { q: string; a: string[]; h: string }[] = g.cfg.items ?? []
  const i: number = g.st.i ?? 0
  const solved: Record<string, 'ok' | 'hint' | 'fail'> = g.st.solved ?? {}
  const [text, setText] = useState('')
  const [wrong, setWrong] = useState(false)
  const state = solved[String(i)]
  const last = i >= items.length - 1
  const score = Object.values(solved).filter((v) => v === 'ok').length
  useEffect(() => { setText(''); setWrong(false) }, [i])
  if (g.s.status === 'done') return <Done g={g}><Card className="grid justify-items-center gap-2 text-center"><Lightbulb className="text-accent" /><p className="font-display text-2xl font-semibold">{score} de {items.length}</p><p className="text-soft">Resueltas entre los dos.</p></Card></Done>
  if (!items[i]) return null
  const try_ = () => {
    if (sameAnswer(text, ...items[i].a)) { feel.ok(); void g.set((st) => ({ ...st, solved: { ...(st.solved ?? {}), [String(i)]: 'ok' } })); g.award(`r${i}`, g.me, 1) }
    else { feel.fail(); setWrong(true); setTimeout(() => setWrong(false), 1200) }
  }
  return (
    <Stage step={i} of={items.length} hint="Pueden responder los dos; cuenta igual.">
      <Prompt>{items[i].q}</Prompt>
      {state ? (
        <Card className={cx('a-flip grid gap-1', state === 'ok' && 'border-good/50')}>
          <p className="font-semibold">{state === 'ok' ? '¡Correcto!' : 'La respuesta era:'}</p>
          <p className="text-soft">{items[i].a[0]}</p>
        </Card>
      ) : (
        <div className="grid gap-2">
          <input value={text} maxLength={40} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && text.trim() && try_()} placeholder="Escribe la respuesta"
            className={cx('min-h-13 rounded-2xl border bg-card px-4 outline-none focus:border-accent', wrong ? 'border-bad' : 'border-line')} />
          {wrong && <p className="text-sm text-bad">No es esa. Sigan probando.</p>}
          <Btn wide disabled={!text.trim()} onClick={try_}>Probar</Btn>
          <div className="grid grid-cols-2 gap-2">
            <Btn look="soft" onClick={() => g.set((st) => ({ ...st, hints: [...new Set([...(st.hints ?? []), i])] }))}>Pista</Btn>
            <Btn look="plain" onClick={() => g.set((st) => ({ ...st, solved: { ...(st.solved ?? {}), [String(i)]: 'fail' } }))}>Rendirse</Btn>
          </div>
          {(g.st.hints ?? []).includes(i) && <Card className="a-fade bg-accent/10"><p className="text-sm">{items[i].h}</p></Card>}
        </div>
      )}
      {state && <Next onNext={() => (last ? g.finish(`${score} de ${items.length} adivinanzas`) : step(g, i))} last={last} />}
    </Stage>
  )
}

const ICONS = { Heart, Moon, Plane, Music, Coffee, Camera, Gift, Key, Umbrella, Star, Cat, Flower2 }
type IconName = keyof typeof ICONS

/** Memoria: tablero compartido, por turnos. */
export function Memory({ g }: { g: Game }) {
  const pairs: number = g.cfg.pairs ?? 8
  const deck: IconName[] = useMemo(() => {
    const names = Object.keys(ICONS).slice(0, pairs) as IconName[]
    const d = [...names, ...names]
    const rnd = seeded(g.cfg.seed ?? 1)
    for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [d[i], d[j]] = [d[j], d[i]] }
    return d
  }, [pairs, g.cfg.seed])
  const done: Record<number, Slot> = g.st.done ?? {}
  const up: number[] = g.st.up ?? []
  const turn: Slot = (g.st.turn ?? g.s.created_by) as Slot
  const points: Record<Slot, number> = { 1: 0, 2: 0 }
  for (const s of Object.values(done)) points[s as Slot] += 0.5
  const finished = Object.keys(done).length === deck.length
  const resolving = useRef(false)

  // Dos cartas levantadas: se resuelven desde el teléfono al que le toca
  useEffect(() => {
    if (up.length !== 2 || turn !== g.me || resolving.current) return
    resolving.current = true
    const [a, b] = up
    const hit = deck[a] === deck[b]
    if (hit) feel.ok()
    const t = setTimeout(() => {
      void g.set((st) => {
        if ((st.up ?? []).length !== 2) return st
        return hit
          ? { ...st, up: [], done: { ...(st.done ?? {}), [a]: g.me, [b]: g.me } }
          : { ...st, up: [], turn: g.you }
      }).finally(() => { resolving.current = false })
    }, hit ? 500 : 1100)
    return () => { clearTimeout(t); resolving.current = false }
  }, [up.join(','), turn]) // eslint-disable-line

  if (g.s.status === 'done') return <Done g={g}><Score g={g} points={{ 1: points[1], 2: points[2] }} title="Parejas encontradas" /></Done>
  return (
    <div className="grid gap-4">
      <div className="flex justify-center gap-6">
        {[g.me, g.you].map((s) => (
          <div key={s} className="grid justify-items-center"><Orb slot={s} name={g.names[s]} size={38} dim={turn !== s} /><span className="font-display text-xl font-bold">{points[s]}</span></div>
        ))}
      </div>
      <Turn g={g} slot={turn} verb="levanta" />
      <div className="grid grid-cols-4 gap-2">
        {deck.map((name, n) => {
          const Icon = ICONS[name]
          const shown = up.includes(n) || done[n] !== undefined
          return (
            <button key={n} aria-label={shown ? name : `Carta ${n + 1}`} disabled={turn !== g.me || shown || up.length >= 2}
              onClick={() => g.set((st) => ((st.up ?? []).length >= 2 || (st.up ?? []).includes(n) || (st.done ?? {})[n] !== undefined ? st : { ...st, up: [...(st.up ?? []), n] }))}
              className={cx('grid aspect-square place-items-center rounded-2xl border transition', shown ? 'a-flip border-accent/60 bg-accent/15' : 'border-line bg-card active:scale-95',
                done[n] !== undefined && 'opacity-55')}>
              {shown ? <Icon size={26} style={{ color: done[n] ? (done[n] === 1 ? 'var(--one)' : 'var(--two)') : 'var(--accent)' }} /> : <Heart size={18} className="text-soft opacity-30" />}
            </button>
          )
        })}
      </div>
      {finished && <Btn wide onClick={() => g.finish(`Parejas: ${points[1]} y ${points[2]}`)}>Ver resultado</Btn>}
    </div>
  )
}

/** Reto de observación: encuentra el distinto antes que tu pareja. */
export function Spot({ g }: { g: Game }) {
  const r = useRoom()
  const rounds: number = g.cfg.rounds ?? 6
  const i: number = g.st.i ?? 0
  const k = `r${i}`
  const startedAt: number | undefined = (g.st.at ?? {})[String(i)]
  const grid = useMemo(() => {
    const rnd = seeded((g.cfg.seed ?? 1) + i * 7919)
    const names = Object.keys(ICONS) as IconName[]
    const size = 4 + Math.min(2, Math.floor(i / 2))
    const base = names[Math.floor(rnd() * names.length)]
    const odd = Math.floor(rnd() * size * size)
    const tilt = 8 + Math.floor(rnd() * 20)
    return { size, base, odd, tilt }
  }, [i, g.cfg.seed])
  const both = g.both(k)
  const points: Record<Slot, number> = { 1: 0, 2: 0 }
  for (let n = 0; n < rounds; n++) {
    const m = g.move(`r${n}`)
    const ok = ([1, 2] as Slot[]).filter((s) => (m[s] as any)?.ok)
    if (ok.length === 2) { const t1 = (m[1] as any).t, t2 = (m[2] as any).t; points[t1 <= t2 ? 1 : 2] += 1 } else if (ok.length === 1) points[ok[0]] += 1
  }
  const last = i >= rounds - 1
  useEffect(() => { if (!startedAt && g.s.status === 'active') void g.set((st) => ({ ...st, at: { ...(st.at ?? {}), [String(i)]: r.now() + 1000 } })) }, [i, !!startedAt]) // eslint-disable-line
  useTick(200, !startedAt || startedAt > r.now())
  if (g.s.status === 'done') return <Done g={g}><Score g={g} points={points} title="Ojo rápido" /></Done>
  const waiting = !startedAt || startedAt > r.now()
  const mine = g.move(k)[g.me] as { ok: boolean; t: number } | undefined
  const Icon = ICONS[grid.base]
  if (both) { const ok = ([1, 2] as Slot[]).filter((s) => (g.move(k)[s] as any)?.ok); if (ok.length === 1) g.award(k, ok[0], 1); else if (ok.length === 2) g.award(k, ((g.move(k)[1] as any).t <= (g.move(k)[2] as any).t ? 1 : 2), 1) }
  return (
    <Stage step={i} of={rounds} hint="Toca el que está girado.">
      {waiting ? <Card className="grid place-items-center py-10"><Zap className="a-breathe text-accent" size={30} /></Card> : (
        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${grid.size}, minmax(0, 1fr))` }}>
          {Array.from({ length: grid.size * grid.size }, (_, n) => (
            <button key={n} aria-label={`Casilla ${n + 1}`} disabled={mine !== undefined}
              onClick={() => g.submit(k, { ok: n === grid.odd, t: Math.round(r.now() - (startedAt ?? r.now())) })}
              className={cx('grid aspect-square place-items-center rounded-xl border border-line bg-card transition active:scale-90',
                both && n === grid.odd && 'border-good bg-good/20')}>
              <Icon size={Math.max(14, 30 - grid.size * 2)} className="text-accent" style={n === grid.odd ? { transform: `rotate(${grid.tilt}deg)` } : undefined} />
            </button>
          ))}
        </div>
      )}
      {mine && !both && <Waiting g={g} />}
      {both && (
        <>
          <Card className="text-center"><p className="font-semibold">{(g.move(k)[g.me] as any)?.ok ? `Lo viste en ${(g.move(k)[g.me] as any).t} ms` : 'Fallaste esta'}</p></Card>
          <Next onNext={() => (last ? g.finish(`${points[1]} a ${points[2]}`) : step(g, i))} last={last} />
        </>
      )}
    </Stage>
  )
}

/** Juego de palabras tipo “Basta”: una letra, cuatro categorías y un minuto y medio. */
export function WordGame({ g }: { g: Game }) {
  const r = useRoom()
  const cats: string[] = g.cfg.cats ?? []
  const letter: string = g.cfg.letter ?? 'A'
  const endsAt: number | undefined = g.st.endsAt
  const [vals, setVals] = useState<string[]>(() => cats.map(() => ''))
  const both = g.both('resp')
  const mine = g.move('resp')[g.me] as string[] | undefined

  useEffect(() => { if (!endsAt && g.s.status === 'active') void g.set((st) => (st.endsAt ? st : { ...st, endsAt: r.now() + (g.cfg.seconds ?? 90) * 1000 })) }, [!!endsAt]) // eslint-disable-line

  const points: Record<Slot, number> = { 1: 0, 2: 0 }
  if (both) {
    const a = g.move('resp')[1] as string[], b = g.move('resp')[2] as string[]
    cats.forEach((_, n) => {
      const x = (a[n] ?? '').trim(), y = (b[n] ?? '').trim()
      const okX = x.toUpperCase().startsWith(letter), okY = y.toUpperCase().startsWith(letter)
      if (okX) points[1] += okY && sameAnswer(x, y) ? 1 : 2
      if (okY) points[2] += okX && sameAnswer(x, y) ? 1 : 2
    })
  }
  if (g.s.status === 'done') return <Done g={g}><Score g={g} points={points} title="Basta" /></Done>
  return (
    <div className="grid gap-4">
      <Card className="grid justify-items-center gap-1 bg-accent/10 text-center">
        <p className="text-sm text-soft">Letra</p><p className="font-display text-5xl font-bold text-accent">{letter}</p>
      </Card>
      {endsAt && !mine && <Countdown endsAt={endsAt} now={r.now} onEnd={() => g.submit('resp', vals)} />}
      {!mine ? (
        <div className="grid gap-3">
          {cats.map((c, n) => (
            <label key={c} className="block"><span className="mb-1 block text-sm font-medium text-soft">{c}</span>
              <input value={vals[n]} maxLength={40} onChange={(e) => setVals((v) => v.map((x, m) => (m === n ? e.target.value : x)))}
                className="min-h-13 w-full rounded-2xl border border-line bg-card px-4 outline-none focus:border-accent" /></label>
          ))}
          <Btn wide onClick={() => g.submit('resp', vals)}>¡Basta!</Btn>
        </div>
      ) : !both ? <Waiting g={g} /> : (
        <div className="grid gap-3">
          {cats.map((c, n) => {
            const a = (g.move('resp')[g.me] as string[])[n] || '—', b = (g.move('resp')[g.you] as string[])[n] || '—'
            const dup = a !== '—' && b !== '—' && sameAnswer(a, b)
            return (
              <Card key={c} className="grid gap-1">
                <p className="text-sm font-semibold text-soft">{c}{dup && <span className="ml-2 text-accent">repetida</span>}</p>
                <p className="flex items-center gap-2"><Orb slot={g.me} name={g.names[g.me]} size={22} />{a}</p>
                <p className="flex items-center gap-2"><Orb slot={g.you} name={g.youName} size={22} />{b}</p>
              </Card>
            )
          })}
          <Btn wide onClick={() => { g.award('final', g.me, Math.max(1, Math.min(50, points[g.me]))); void g.finish(`Basta con la ${letter}: ${points[1]} a ${points[2]}`) }}>Ver resultado</Btn>
        </div>
      )}
      <Answered g={g} k="resp" />
    </div>
  )
}
