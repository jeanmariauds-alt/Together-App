import { useEffect } from 'react'
import { Compass, Flag } from 'lucide-react'
import { Btn, Card, Choice, Orb } from '../ui/kit'
import { Scene } from '../ui/art'
import { Done, Waiting } from './shared'
import { adventures } from '../content/adventures'
import type { Game } from '../lib/room'

/** Aventura: la historia avanza solo cuando los dos votan. Si no coinciden, decide el azar compartido. */
export function Adventure({ g }: { g: Game }) {
  const a = adventures.find((x) => x.id === g.cfg.adventure)!
  const path: string[] = g.st.path ?? [a.start]
  const at = path[path.length - 1]
  const scene = a.scenes[at]
  const k = `v${path.length}`
  const mine = g.move(k)[g.me] as number | undefined
  const ended = scene.options.length === 0

  if (g.s.status === 'done' || ended) {
    return (
      <Done g={g}>
        <Card className="a-pop grid gap-3">
          <Flag className="text-accent" />
          <h3 className="text-2xl font-semibold">{a.title}</h3>
          <p>{scene.text}</p>
          <p className="text-sm text-soft">Tomaron {path.length - 1} decisiones juntos.</p>
        </Card>
        {g.s.status !== 'done' && <Btn wide onClick={() => g.finish(scene.text.slice(0, 200))}>Guardar este final</Btn>}
      </Done>
    )
  }

  // Cuando los dos han votado, la historia avanza. Si no coinciden, decide el azar (igual en ambos teléfonos).
  const v1 = g.move(k)[1] as number | undefined, v2 = g.move(k)[2] as number | undefined
  useEffect(() => {
    if (v1 === undefined || v2 === undefined || ended || g.s.status !== 'active') return
    const pick = v1 === v2 ? v1 : ((g.cfg.seed ?? 1) + path.length) % 2 === 0 ? v1 : v2
    const go = scene.options[pick]?.go
    if (!go || !a.scenes[go]) return
    void g.set((st) => ((st.path ?? [a.start]).length === path.length ? { ...st, path: [...path, go] } : st))
  }, [v1, v2, path.length]) // eslint-disable-line

  return (
    <div className="grid gap-4">
      <Scene id={a.art === 'isla' ? 'aventuras' : a.art === 'terror' ? 'misterios' : a.art === 'espacio' ? 'sorpresa' : 'romance'} className="h-32 w-full rounded-3xl object-cover" />
      <Card><p className="text-[17px] leading-relaxed">{scene.text}</p></Card>
      <p className="flex items-center gap-2 text-sm text-soft"><Compass size={16} /> Los dos votan. Si eligen distinto, la isla decide.</p>
      <div className="grid gap-2">
        {scene.options.map((o, n) => {
          const theirs = g.move(k)[g.you] === n
          return (
            <Choice key={n} disabled={mine !== undefined} on={mine === n} onClick={() => g.submit(k, n)}>
              <span className="flex items-center justify-between gap-3"><span className="font-medium">{o.label}</span>
                {theirs && <Orb slot={g.you} name={g.youName} size={24} />}</span>
            </Choice>
          )
        })}
      </div>
      {mine !== undefined && !g.both(k) && <Waiting g={g} text="Esperando el voto de" />}
    </div>
  )
}

export function AdventurePicker({ onPick }: { onPick: (id: string) => void }) {
  return (
    <div className="grid gap-4">
      {adventures.map((a) => (
        <button key={a.id} onClick={() => onPick(a.id)} className="overflow-hidden rounded-3xl border border-line text-left transition active:scale-[.99]">
          <Scene id={a.art === 'isla' ? 'aventuras' : a.art === 'terror' ? 'misterios' : a.art === 'espacio' ? 'sorpresa' : 'romance'} className="h-28 w-full object-cover" />
          <div className="bg-card p-4"><h3 className="text-xl font-semibold">{a.title}</h3><p className="mt-1 text-sm text-soft">{a.tagline}</p></div>
        </button>
      ))}
    </div>
  )
}
