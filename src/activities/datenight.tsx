import { useEffect } from 'react'
import { Check, Moon, Play, Sparkles } from 'lucide-react'
import { Btn, Card, cx, Orb } from '../ui/kit'
import { Scene } from '../ui/art'
import { useGame, useRoom } from '../lib/room'
import type { Game } from '../lib/room'
import { byId } from './registry'
import { step } from './shared'
import { shuffle, surprisesPick } from './helpers'

export interface StagePlan { label: string; blurb: string; activity?: string; rounds?: number; text?: string }

/** Arma la cita según la duración elegida. */
export async function planDate(minutes: number, level: 'suave' | 'media' | 'intensa'): Promise<StagePlan[]> {
  const short = minutes <= 25, long = minutes >= 60
  const n = (a: number, b: number, c: number) => (short ? a : long ? c : b)
  return [
    { label: 'Bienvenida', blurb: 'Pónganse cómodos y salúdense como se debe.', text: 'Enciendan algo de luz cálida, pongan música si quieren y mírense un momento antes de empezar. Esta cita dura ' + minutes + ' minutos y es solo de ustedes.' },
    { label: 'Para romper el hielo', blurb: 'Un juego rápido', activity: 'either', rounds: n(6, 10, 14) },
    { label: 'Algo divertido', blurb: 'Risa garantizada', activity: shuffle(['draw', 'likely', 'rps', 'story'])[0], rounds: n(3, 4, 5) },
    { label: 'Conocerse más', blurb: 'Preguntas de verdad', activity: level === 'intensa' ? 'deep' : 'romantic', rounds: n(4, 6, 8) },
    ...(long ? [{ label: 'Un reto entre los dos', blurb: 'A ver quién gana', activity: 'trivia', rounds: 8 }] : []),
    { label: 'Momento romántico', blurb: 'Planear algo juntos', activity: shuffle(['idealdate', 'trip'])[0] },
    { label: 'Sorpresa final', blurb: 'Lo último de la noche', text: await surprisesPick() },
  ]
}

export function DateNight({ g, render }: { g: Game; render: (sessionId: string, onDone: () => void) => React.ReactNode }) {
  const r = useRoom()
  const stages: StagePlan[] = g.cfg.stages ?? []
  const at: number = g.st.at ?? 0
  const children: Record<string, string> = g.st.children ?? {}
  const stage = stages[at]
  const childId = children[String(at)]
  const done = at >= stages.length

  const advance = () => (at + 1 >= stages.length ? g.finish(`Date Night de ${g.cfg.minutes} minutos`) : step(g, at, 'at'))

  // Crea la actividad de la etapa (solo un teléfono la crea; el otro la recibe)
  useEffect(() => {
    if (!stage?.activity || childId || g.s.status !== 'active') return
    if (g.me !== g.s.created_by) return
    const a = byId(stage.activity)
    if (!a?.build) return
    void r.guard((async () => {
      const spec = await a.build!({ level: g.cfg.level ?? 'media', custom: [], rounds: stage.rounds ?? 0 })
      const s = await r.start(spec.kind, spec.title || a.title, { ...spec.config, aid: a.id }, spec.state, g.s.id)
      await g.set((st) => ({ ...st, children: { ...(st.children ?? {}), [String(at)]: s.id } }))
    })())
  }, [at, childId, stage?.activity]) // eslint-disable-line

  if (g.s.status === 'done' || done) {
    return (
      <div className="grid gap-4">
        <Card className="a-pop grid justify-items-center gap-3 text-center">
          <Moon className="text-accent" size={28} />
          <h3 className="font-display text-2xl font-semibold">Fin de la cita</h3>
          <p className="text-soft">Pasaron {g.cfg.minutes} minutos juntos, con {stages.length} momentos.</p>
          <div className="flex gap-3">{[g.me, g.you].map((s) => <Orb key={s} slot={s} name={g.names[s]} size={44} />)}</div>
        </Card>
        <Btn wide look="soft" onClick={() => g.onDone?.('')}>Volver al inicio</Btn>
      </div>
    )
  }

  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-1.5">
        {stages.map((s, i) => (
          <span key={i} className={cx('h-1.5 flex-1 rounded-full', i < at ? 'bg-accent' : i === at ? 'bg-accent/60' : 'bg-line')} title={s.label} />
        ))}
      </div>
      <div>
        <p className="text-sm font-medium text-soft">Etapa {at + 1} de {stages.length}</p>
        <h2 className="font-display text-2xl font-semibold">{stage.label}</h2>
        <p className="text-soft">{stage.blurb}</p>
      </div>

      {stage.text ? (
        <>
          <Card className="bg-accent/10"><p className="text-[17px] leading-relaxed">{stage.text}</p></Card>
          <Btn wide onClick={advance}><Check size={18} /> Listo, seguimos</Btn>
        </>
      ) : childId ? (
        <>
          <div className="rounded-3xl border border-line p-4">{render(childId, advance)}</div>
          <Btn wide look="plain" onClick={advance}>Saltar esta etapa</Btn>
        </>
      ) : (
        <Card className="grid justify-items-center gap-3 py-8 text-center">
          <Sparkles className="a-breathe text-accent" />
          <p className="text-soft">{g.me === g.s.created_by ? 'Preparando la actividad…' : `${g.youName} está abriendo esta etapa…`}</p>
        </Card>
      )}
    </div>
  )
}

/** Carta de presentación con la duración. */
export function DateNightIntro({ minutes }: { minutes: number }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-line">
      <Scene id="date" className="h-28 w-full object-cover" />
      <div className="bg-card p-4"><p className="font-display text-xl font-semibold">Una cita de {minutes} minutos</p>
        <p className="mt-1 text-sm text-soft">Seis momentos seguidos: bienvenida, un juego, algo divertido, preguntas, algo romántico y una sorpresa.</p></div>
    </div>
  )
}

/** Hook que necesita el contenedor para renderizar actividades hijas. */
export function useChild(id: string, onDone: () => void) { return useGame(id, onDone) }

export { Play }
