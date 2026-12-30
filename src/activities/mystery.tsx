import { useState } from 'react'
import { Check, FileSearch, Gavel, MessageSquare, Users } from 'lucide-react'
import { Btn, Card, Choice, cx, Orb, Sheet } from '../ui/kit'
import { Evidence } from '../ui/evidence'
import { Portrait } from '../ui/art'
import { Done, Prompt, Waiting } from './shared'
import { mysteries } from '../content/mysteries'
import type { Game } from '../lib/room'
import type { Slot } from '../lib/types'

/**
 * Misterio: cada participante ve la mitad de las pistas y la mitad de las respuestas.
 * Para resolverlo tienen que contarse lo que encontró cada uno.
 */
export function Mystery({ g }: { g: Game }) {
  const m = mysteries.find((x) => x.id === g.cfg.mystery)!
  const found: string[] = g.st.found ?? []
  const asked: string[] = g.st.asked ?? []
  const [tab, setTab] = useState<'pistas' | 'gente'>('pistas')
  const [open, setOpen] = useState<string | null>(null)
  const [accuse, setAccuse] = useState(false)
  const mySide = g.me === g.s.created_by ? 1 : 2
  const myClues = m.clues.filter((c) => c.side === 0 || c.side === mySide)
  const blocked = (needs?: string) => !!needs && !found.includes(needs)
  const verdict = g.move('acusacion')
  const both = g.both('acusacion')

  if (g.s.status === 'done' || both) {
    const mine = verdict[g.me] as string | undefined
    const agree = verdict[1] === verdict[2]
    const right = mine === m.culprit
    const keysFound = m.keys.filter((k) => found.includes(k)).length
    return (
      <Done g={g}>
        <Card className="a-pop grid gap-3">
          <p className="font-display text-2xl font-semibold">{agree && right ? 'Caso resuelto' : right ? 'Tú acertaste' : agree ? 'Se equivocaron' : 'No se pusieron de acuerdo'}</p>
          <div className="flex items-center gap-4">
            <Portrait f={m.suspects.find((s) => s.id === m.culprit)!.face} className="w-20 shrink-0 rounded-2xl" />
            <div><p className="text-sm text-soft">Culpable</p><p className="font-display text-xl font-semibold">{m.suspects.find((s) => s.id === m.culprit)!.name}</p></div>
          </div>
          <p className="text-soft">{m.motive}</p>
          <p>{m.solution}</p>
          <p className="text-sm text-soft">Encontraron {found.length} de {m.clues.length} pistas, {keysFound} de {m.keys.length} decisivas.</p>
          {!agree && <p className="text-sm text-soft">Tú acusaste a {m.suspects.find((s) => s.id === mine)?.name ?? '—'} y {g.youName} a {m.suspects.find((s) => s.id === verdict[g.you])?.name ?? '—'}.</p>}
        </Card>
      </Done>
    )
  }

  return (
    <div className="grid gap-4">
      <Card className="bg-accent/10"><p className="mb-1 text-sm font-semibold text-accent">{m.place}</p><p>{m.intro}</p></Card>
      <div className="flex items-center justify-between gap-3 text-sm text-soft">
        <span className="flex items-center gap-2"><FileSearch size={16} />{found.length}/{m.clues.length} pistas</span>
        <span className="flex items-center gap-2"><MessageSquare size={16} />{asked.length} preguntas</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {([['pistas', 'Escena', FileSearch], ['gente', 'Sospechosos', Users]] as const).map(([k, t, Icon]) => (
          <button key={k} onClick={() => setTab(k)} className={cx('flex min-h-12 items-center justify-center gap-2 rounded-2xl border font-semibold transition', tab === k ? 'border-accent bg-accent/15' : 'border-line bg-card text-soft')}>
            <Icon size={18} />{t}
          </button>
        ))}
      </div>

      {tab === 'pistas' ? (
        <div className="grid gap-3">
          <p className="text-sm text-soft">Tienes {myClues.length} lugares que revisar. {g.youName} revisa otros: cuéntense lo que encuentren.</p>
          {myClues.map((c) => {
            const got = found.includes(c.id)
            const lock = blocked(c.needs)
            return (
              <button key={c.id} disabled={lock} onClick={() => { setOpen(c.id); if (!got) void g.set((st) => ({ ...st, found: [...new Set([...(st.found ?? []), c.id])] })) }}
                className={cx('overflow-hidden rounded-3xl border text-left transition active:scale-[.99] disabled:opacity-45', got ? 'border-accent/50' : 'border-line')}>
                <Evidence pic={c.pic} photo={c.photo} n={m.clues.indexOf(c) + 1} className="h-40 w-full" />
                <div className="bg-card p-4">
                  <p className="flex items-center gap-2 font-semibold">{c.title}{got && <Check size={16} className="text-good" />}</p>
                  <p className="text-sm text-soft">{lock ? 'Necesitas encontrar antes otra pista' : got ? 'Ya la revisaste' : 'Sin revisar'}</p>
                </div>
              </button>
            )
          })}
          {found.length >= 4 && <Btn wide look="soft" onClick={() => setAccuse(true)}><Gavel size={18} /> Hacer la acusación</Btn>}
        </div>
      ) : (
        <div className="grid gap-3">
          {m.suspects.map((s) => (
            <button key={s.id} onClick={() => setOpen('s:' + s.id)} className="flex items-center gap-4 rounded-3xl border border-line bg-card p-3 text-left transition active:scale-[.99]">
              <Portrait f={s.face} className="w-16 shrink-0 rounded-2xl" />
              <div className="min-w-0"><p className="font-semibold">{s.name}</p><p className="truncate text-sm text-soft">{s.role}</p></div>
            </button>
          ))}
          <Btn wide look="soft" onClick={() => setAccuse(true)}><Gavel size={18} /> Hacer la acusación</Btn>
        </div>
      )}

      {open && !open.startsWith('s:') && (() => {
        const c = m.clues.find((x) => x.id === open)!
        return <Sheet title={c.title} onClose={() => setOpen(null)}>
          <Evidence pic={c.pic} photo={c.photo} className="mb-4 aspect-[16/10] w-full rounded-2xl" />
          <p className="mb-5">{c.text}</p>
          <Btn wide look="soft" onClick={() => setOpen(null)}>Cerrar</Btn>
        </Sheet>
      })()}

      {open?.startsWith('s:') && (() => {
        const s = m.suspects.find((x) => x.id === open.slice(2))!
        const mineQ = s.answers.filter((a) => a.side === mySide)
        return (
          <Sheet title={s.name} onClose={() => setOpen(null)}>
            <div className="mb-4 flex items-center gap-4"><Portrait f={s.face} className="w-24 shrink-0 rounded-2xl" />
              <div><p className="text-sm text-soft">{s.role}</p><p className="mt-1 text-sm">{s.profile}</p></div></div>
            <p className="mb-3 text-sm text-soft">Solo puedes hacerle estas preguntas. {g.youName} tiene otras.</p>
            <div className="grid gap-3 pb-2">
              {mineQ.map((a) => {
                const id = s.id + ':' + a.q
                const done = asked.includes(id)
                return (
                  <div key={a.q}>
                    <Choice on={done} onClick={() => !done && g.set((st) => ({ ...st, asked: [...new Set([...(st.asked ?? []), id])] }))}>
                      <span className="font-medium">{a.q}</span>
                    </Choice>
                    {done && <Card className="a-flip mt-2 bg-accent/10"><p className="italic">“{a.a}”</p></Card>}
                  </div>
                )
              })}
            </div>
          </Sheet>
        )
      })()}

      {accuse && (
        <Sheet title="La acusación" onClose={() => setAccuse(false)}>
          <p className="mb-4 text-soft">Los dos deben acusar. Pónganse de acuerdo antes: el caso se cierra cuando ambos hayan elegido.</p>
          <div className="grid gap-2 pb-2">
            {m.suspects.map((s) => (
              <Choice key={s.id} disabled={verdict[g.me] !== undefined} on={verdict[g.me] === s.id} onClick={() => g.submit('acusacion', s.id)}>
                <span className="flex items-center gap-3"><Portrait f={s.face} className="w-10 shrink-0 rounded-xl" /><span><span className="block font-semibold">{s.name}</span><span className="block text-sm text-soft">{s.role}</span></span></span>
              </Choice>
            ))}
            {verdict[g.me] !== undefined && <Waiting g={g} text="Falta la acusación de" />}
          </div>
        </Sheet>
      )}
    </div>
  )
}

/** Portada para elegir misterio. */
export function MysteryPicker({ onPick }: { onPick: (id: string) => void }) {
  return (
    <div className="grid gap-4">
      {mysteries.map((m) => (
        <button key={m.id} onClick={() => onPick(m.id)} className="overflow-hidden rounded-3xl border border-line text-left transition active:scale-[.99]">
          <Evidence pic={m.id === 'faro' ? 'linterna' : m.id === 'teatro' ? 'joya' : 'planta'} photo={m.cover} className="h-36 w-full" />
          <div className="bg-card p-4">
            <h3 className="text-xl font-semibold">{m.title}</h3>
            <p className="mt-1 text-sm text-soft">{m.tagline}</p>
            <p className="mt-2 text-sm text-accent">{m.minutes} min · {m.suspects.length} sospechosos</p>
          </div>
        </button>
      ))}
    </div>
  )
}

export function MysteryIntro({ g, slot }: { g: Game; slot: Slot }) {
  return <Prompt small><span className="flex items-center gap-2"><Orb slot={slot} name={g.names[slot]} size={24} /> Cada uno investiga por su lado</span></Prompt>
}
