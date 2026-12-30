import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Check, ChevronRight, Hourglass, Trophy } from 'lucide-react'
import { Bar, Btn, Card, Choice, cx, Orb, Spinner, useTick } from '../ui/kit'
import { RotateCcw } from 'lucide-react'
import { useRoom } from '../lib/room'
import { byId } from './registry'
import { navigate } from '../lib/util'
import { feel } from '../lib/feel'
import { other, type Slot } from '../lib/types'
import { mmss, seeded } from '../lib/util'
import type { Game } from '../lib/room'

/** Marco común: título, progreso y contenido. */
export function Stage({ step, of, hint, children }: { step?: number; of?: number; hint?: string; children: ReactNode }) {
  return (
    <div className="grid gap-4">
      {of != null && step != null && (
        <div className="grid gap-2">
          <p className="text-sm font-medium text-soft">Ronda {Math.min(step + 1, of)} de {of}</p>
          <Bar value={(step + 1) / of} />
        </div>
      )}
      {hint && <p className="text-soft">{hint}</p>}
      {children}
    </div>
  )
}

export const Prompt = ({ children, small }: { children: ReactNode; small?: boolean }) => (
  <Card className="bg-accent/10"><p className={cx('font-display font-semibold', small ? 'text-xl' : 'text-[26px] leading-tight')}>{children}</p></Card>
)

export function Waiting({ g, text = 'Esperando a' }: { g: Game; text?: string }) {
  return <p className="flex items-center justify-center gap-2 py-3 text-soft"><Hourglass size={16} className="a-breathe" /> {text} {g.youName}…</p>
}

/** kYou: para las rondas donde cada uno entrega algo distinto (uno responde y el
 *  otro adivina), para que el tic aparezca en quien ya hizo lo suyo. */
export function Answered({ g, k, kYou }: { g: Game; k: string; kYou?: string }) {
  const clave = (s: Slot) => (s === g.me ? k : (kYou ?? k))
  const them = g.moved(clave(g.you), g.you)
  return (
    <div className="flex items-center justify-center gap-5 py-1 text-sm text-soft">
      {[g.me, g.you].map((s) => (
        <span key={s} className="flex items-center gap-2"><Orb slot={s} name={g.names[s]} size={26} dim={!g.moved(clave(s), s)} />{s === g.me ? 'Tú' : g.names[s]}{g.moved(clave(s), s) ? ' ✓' : '…'}</span>
      ))}
      {!them && <span className="sr-only">Esperando respuesta</span>}
    </div>
  )
}

/** Avanza de ronda sólo desde la ronda que se está viendo. Si los dos tocan
 *  Siguiente a la vez, la segunda pulsación no se salta una pregunta. */
export function step(g: Game, from: number, key: 'i' | 'at' | 'round' = 'i') {
  return g.set((st) => ((st[key] ?? 0) === from ? { ...st, [key]: from + 1 } : st))
}

/** Dos respuestas reveladas a la vez. */
export function Pair({ g, k, render }: { g: Game; k: string; render?: (v: any) => ReactNode }) {
  const m = g.move(k)
  useEffect(() => { feel.reveal() }, [])
  const show = (v: any) => (render ? render(v) : <p className="whitespace-pre-wrap break-words">{String(v)}</p>)
  return (
    <div className="grid gap-3">
      {[g.me, g.you].map((s) => (
        <Card key={s} className="a-flip">
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold" style={{ color: s === 1 ? 'var(--one)' : 'var(--two)' }}><Orb slot={s} name={g.names[s]} size={24} />{s === g.me ? 'Tú' : g.names[s]}</p>
          {m[s] !== undefined ? show(m[s]) : <p className="text-soft">Sin respuesta</p>}
        </Card>
      ))}
    </div>
  )
}

export function Next({ onNext, last, label }: { onNext: () => void; last?: boolean; label?: string }) {
  return <Btn wide onClick={onNext}>{label ?? (last ? 'Ver resultado' : 'Siguiente')}{!last && <ChevronRight size={18} />}</Btn>
}

export function Score({ g, points, title = 'Resultado' }: { g: Game; points: Partial<Record<Slot, number>>; title?: string }) {
  const a = points[g.me] ?? 0, b = points[g.you] ?? 0
  useEffect(() => { a >= b ? feel.win() : feel.fail() }, []) // eslint-disable-line
  return (
    <Card className="grid justify-items-center gap-3 text-center">
      <Trophy className="text-accent" />
      <h3 className="text-2xl font-semibold">{title}</h3>
      <div className="flex items-end gap-6">
        {[g.me, g.you].map((s) => (
          <div key={s} className="grid justify-items-center gap-1">
            <Orb slot={s} name={g.names[s]} size={52} />
            <span className="font-display text-3xl font-bold">{points[s] ?? 0}</span>
            <span className="text-sm text-soft">{s === g.me ? 'Tú' : g.names[s]}</span>
          </div>
        ))}
      </div>
      <p className="text-soft">{a === b ? 'Empate: nadie friega los platos.' : a > b ? '¡Ganaste esta vez!' : `${g.youName} gana esta ronda.`}</p>
    </Card>
  )
}

export function Done({ g, children }: { g: Game; children: ReactNode }) {
  const r = useRoom()
  const [busy, setBusy] = useState(false)
  const a = g.cfg.aid ? byId(String(g.cfg.aid)) : undefined
  const dentroDeCita = !!g.s.parent_id

  // Si el otro toca "Otra ronda" primero, este teléfono va detrás solo.
  const revancha = Object.values(r.sessions).find((x) => x.replaces === g.s.id)
  useEffect(() => { if (revancha && !dentroDeCita) navigate(`/r/${r.room.id}/s/${revancha.id}`, true) }, [revancha?.id]) // eslint-disable-line

  // Otra ronda con contenido nuevo, sin pasar por el menú
  const again = async () => {
    if (!a) return
    if (a.picker) return navigate(`/r/${r.room.id}/a/${a.id}`)
    if (!a.build) return
    setBusy(true)
    const custom = r.items.filter((x) => x.kind === 'question').map((x) => String(x.body?.text ?? '')).filter(Boolean)
    const o = g.cfg.opt ?? {}
    const spec = await a.build({ level: o.level ?? 'media', custom, rounds: o.rounds ?? 0, mem: r.mem })
    const s = await r.guard(r.replay(g.s.id, spec.kind, spec.title || a.title, { ...spec.config, aid: a.id, opt: o }, spec.state))
    setBusy(false)
    if (s) navigate(`/r/${r.room.id}/s/${s.id}`, true)
  }

  if (dentroDeCita) return <div className="grid gap-4">{children}</div>
  return (
    <div className="grid gap-4">
      {children}
      {a && <Btn wide busy={busy} onClick={again}><RotateCcw size={18} /> Otra ronda</Btn>}
      <Btn wide look={a ? 'plain' : 'soft'} onClick={() => g.onDone?.(g.s.summary ?? '')}>Volver al inicio</Btn>
    </div>
  )
}

/** Turnos: quién juega ahora. */
export function Turn({ g, slot, verb = 'juega' }: { g: Game; slot: Slot; verb?: string }) {
  const mine = slot === g.me
  return (
    <p className={cx('rounded-2xl border px-4 py-3 text-center font-medium', mine ? 'border-accent bg-accent/15' : 'border-line bg-card text-soft')}>
      {mine ? `Te toca: ${verb === 'juega' ? 'juegas tú' : verb}` : `${g.names[slot]} ${verb}`}
    </p>
  )
}

/** Cuenta atrás compartida: termina a la misma hora en los dos teléfonos. */
export function Countdown({ endsAt, now, onEnd }: { endsAt: number; now: () => number; onEnd?: () => void }) {
  const left = endsAt - now()
  useTick(250, left > 0)
  const fired = useRef(false)
  useEffect(() => { if (left <= 0 && !fired.current) { fired.current = true; onEnd?.() } })
  return <p className={cx('text-center font-display text-4xl font-bold tabular-nums', left < 10000 && 'text-bad')}>{mmss(Math.max(0, left))}</p>
}

export const sortedOptions = (q: { o: string[] }, seed: number) => {
  const r = seeded(seed), a = q.o.map((t, i) => ({ t, ok: i === 0, k: r() }))
  return a.sort((x, y) => x.k - y.k)
}

/** Botonera de opciones con respuesta correcta revelada. */
export function Options({ options, choice, answer, onPick, disabled }: { options: string[]; choice?: string; answer?: string; onPick: (v: string) => void; disabled?: boolean }) {
  return (
    <div className="grid gap-2">
      {options.map((t) => (
        <Choice key={t} disabled={disabled || choice !== undefined} on={choice === t} onClick={() => onPick(t)}
          tone={answer === undefined ? undefined : t === answer ? 'good' : choice === t ? 'bad' : undefined}>
          <span className="flex items-center justify-between gap-3">{t}{answer !== undefined && t === answer && <Check size={18} className="shrink-0 text-good" />}</span>
        </Choice>
      ))}
    </div>
  )
}

/** Cuenta los aciertos guardados en el estado compartido. */
/** Reparte los puntos de todas las rondas ya resueltas, no solo de la que está
 *  en pantalla: si pasan deprisa de una a otra, el punto no se pierde. */
export function useAwards(g: Game, rounds: number, listo: (i: number) => boolean,
  scoreOf: (i: number) => Partial<Record<Slot, number>>, keyOf: (i: number) => string) {
  useEffect(() => {
    for (let i = 0; i < rounds; i++) {
      if (!listo(i)) continue
      const s = scoreOf(i)
      for (const slot of [1, 2] as Slot[]) if ((s[slot] ?? 0) > 0) g.award(keyOf(i), slot, s[slot] as number)
    }
  })
}

/** `listo` dice si esa ronda ya se puede puntuar. En los juegos donde cada uno
 *  entrega algo distinto no vale mirar una sola clave: hacen falta las dos. */
export function useTally(g: Game, rounds: number, listo: (i: number) => boolean, scoreOf: (i: number) => Partial<Record<Slot, number>>) {
  return useMemo(() => {
    const t: Record<Slot, number> = { 1: 0, 2: 0 }
    for (let i = 0; i < rounds; i++) if (listo(i)) { const s = scoreOf(i); t[1] += s[1] ?? 0; t[2] += s[2] ?? 0 }
    return t
  }, [g, rounds, listo, scoreOf])
}

export function Loading() { return <Spinner label="Preparando la actividad" /> }

export const otherSlot = other

/** Entrada de texto con envío, pensada para el pulgar. */
export function Reply({ value, onChange, onSend, placeholder, label = 'Enviar', rows = 3, max = 600, busy }: {
  value: string; onChange: (v: string) => void; onSend: () => void; placeholder: string; label?: string; rows?: number; max?: number; busy?: boolean
}) {
  return (
    <div className="grid gap-2">
      <textarea value={value} maxLength={max} rows={rows} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        className="w-full resize-none rounded-2xl border border-line bg-card px-4 py-3 outline-none focus:border-accent" />
      <Btn wide busy={busy} disabled={!value.trim()} onClick={onSend}>{label}</Btn>
    </div>
  )
}

export function useLocal<T>(initial: T) { return useState<T>(initial) }
