import { useMemo, useState } from 'react'
import { ChevronLeft, Link2, Lock, Notebook, Phone, Scale, Search } from 'lucide-react'
import { Btn, Card, cx, Empty, Field, Orb } from '../ui/kit'
import { Evidence } from '../ui/evidence'
import type { Pic } from '../ui/evidence'
import { Done, Waiting } from './shared'
import { casoNico } from '../content/case-nico'
import type { PhoneCase, Side } from '../content/case-format'
import type { Game } from '../lib/room'
import { feel } from '../lib/feel'
import { normalize } from '../lib/util'
import { ICONO, TONO } from '../ui/iconos-caso'

const CASES: Record<string, PhoneCase> = { nico: casoNico }
// Los iconos salen del módulo común: así un caso nuevo no rompe esta pantalla.
const ICONS = ICONO

type Tab = 'telefono' | 'libreta' | 'cruces' | 'veredicto'

/** Misterio de teléfono: cada uno registra una fuente y todo se cruza hablando. */
export function PhoneCaseGame({ g }: { g: Game }) {
  const c = CASES[g.cfg.caso ?? 'nico'] ?? casoNico
  const side: Side = g.me === (g.cfg.primero ?? g.s.created_by) ? 1 : 2
  const [tab, setTab] = useState<Tab>('telefono')
  const [app, setApp] = useState<string | null>(null)
  const [entry, setEntry] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [wrong, setWrong] = useState(false)

  const found: string[] = g.st.found ?? []
  const unlocked: string[] = g.st.unlocked ?? []
  const crossed: string[] = g.st.crossed ?? []

  const tokens = useMemo(() => {
    const t = new Set<string>()
    for (const e of c.entries) if (found.includes(e.id)) e.gives?.forEach((x) => t.add(x))
    for (const l of c.locks) if (unlocked.includes(l.id)) l.gives.forEach((x) => t.add(x))
    for (const l of c.links) if (crossed.includes(l.id)) l.gives?.forEach((x) => t.add(x))
    return t
  }, [c, found.join(), unlocked.join(), crossed.join()]) // eslint-disable-line

  const visible = (e: { needs?: string[] }) => (e.needs ?? []).every((n) => tokens.has(n))
  const mine = c.apps.filter((a) => a.side === side)
  const abierta = (a: { lock?: string }) => !a.lock || unlocked.includes(a.lock)
  const entradasDe = (appId: string) => c.entries.filter((e) => e.app === appId && visible(e))

  const abrir = (id: string) => {
    setEntry(id)
    if (!found.includes(id)) { feel.reveal(); void g.set((st) => ({ ...st, found: [...new Set([...(st.found ?? []), id])] })) }
  }

  // --------------------------------------------------------------- veredicto
  const todasRespondidas = c.verdicts.every((v) => g.both(v.id))
  if (g.s.status === 'done' || todasRespondidas) {
    const aciertos = c.verdicts.filter((v) => g.move(v.id)[g.me] === v.right).length
    const juntos = c.verdicts.filter((v) => g.move(v.id)[1] === g.move(v.id)[2]).length
    return (
      <Done g={g}>
        <Card className="a-pop grid gap-3">
          <Scale className="text-accent" />
          <h3 className="font-display text-2xl font-semibold">{aciertos === c.verdicts.length ? 'Caso cerrado' : aciertos >= 3 ? 'Casi entero' : 'Se les escapó'}</h3>
          <p className="text-soft">{aciertos} de {c.verdicts.length} respuestas correctas. Coincidieron entre ustedes en {juntos}.</p>
          {c.verdicts.map((v) => (
            <div key={v.id} className="border-t border-line pt-3">
              <p className="font-medium">{v.q}</p>
              <p className={cx('text-sm', g.move(v.id)[g.me] === v.right ? 'text-good' : 'text-bad')}>
                Tú: {v.options[g.move(v.id)[g.me] as number] ?? '—'}{g.move(v.id)[g.you] !== g.move(v.id)[g.me] ? ` · ${g.youName}: ${v.options[g.move(v.id)[g.you] as number] ?? '—'}` : ''}
              </p>
              <p className="mt-1 text-sm text-soft">{v.why}</p>
            </div>
          ))}
          <div className="border-t border-line pt-3"><p className="whitespace-pre-wrap">{c.closing}</p></div>
          {c.entries.some((e) => e.red) && (
            <div className="border-t border-line pt-3">
              <p className="mb-2 font-medium">Lo que parecía y no era</p>
              {c.entries.filter((e) => e.red).map((e) => <p key={e.id} className="mb-2 text-sm text-soft"><b className="text-ink">{e.title}:</b> {e.red}</p>)}
            </div>
          )}
          <p className="text-sm text-soft">Encontraron {found.length} de {c.entries.length} piezas y cerraron {crossed.length} de {c.links.length} cruces.</p>
        </Card>
      </Done>
    )
  }

  const pendientes = c.links.filter((l) => !crossed.includes(l.id) && l.needs.every((n) => tokens.has(n))).length

  return (
    <div className="grid gap-4">
      {!found.length && <Card className="bg-accent/10"><p className="mb-2 text-sm font-semibold text-accent">El encargo</p><p>{c.intro}</p><p className="mt-3 border-t border-line pt-3 font-medium">{c.brief[side]}</p></Card>}

      <div className="grid grid-cols-4 gap-1.5">
        {([['telefono', side === 1 ? 'Teléfono' : 'Copia', Phone], ['libreta', 'Libreta', Notebook], ['cruces', 'Cruces', Link2], ['veredicto', 'Veredicto', Scale]] as const).map(([k, t, I]) => (
          <button key={k} onClick={() => { setTab(k); setApp(null); setEntry(null) }}
            className={cx('relative grid min-h-14 place-items-center gap-0.5 rounded-2xl border text-xs font-medium transition', tab === k ? 'border-accent bg-accent/15' : 'border-line bg-card text-soft')}>
            <I size={17} />{t}
            {k === 'cruces' && pendientes > 0 && <span className="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-accent text-[11px] font-bold text-on">{pendientes}</span>}
          </button>
        ))}
      </div>

      {tab === 'telefono' && (entry ? (() => {
        const e = c.entries.find((x) => x.id === entry)!
        return (
          <div className="grid gap-3">
            <button onClick={() => setEntry(null)} className="flex items-center gap-1 text-sm text-soft"><ChevronLeft size={16} /> Volver</button>
            <Card className="grid gap-3">
              <div><p className="font-display text-xl font-semibold">{e.title}</p>{e.when && <p className="text-sm text-soft">{e.when}</p>}</div>
              {e.pic && <Evidence pic={e.pic as Pic} className="aspect-[16/10] w-full rounded-2xl" />}
              {e.chat && (
                <div className="grid gap-2">
                  {e.chat.map((b, i) => (
                    <p key={i} className={cx('max-w-[82%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-[15px]', b.de === 'el' ? 'justify-self-end bg-accent/25' : 'border border-line bg-card')}>
                      {b.t}{b.h && <span className="ml-2 align-bottom text-[11px] text-soft">{b.h}</span>}
                    </p>
                  ))}
                </div>
              )}
              {e.text && <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{e.text}</p>}
            </Card>
          </div>
        )
      })() : app ? (() => {
        const a = c.apps.find((x) => x.id === app)!
        const lock = a.lock ? c.locks.find((l) => l.id === a.lock) : undefined
        if (lock && !unlocked.includes(lock.id)) return (
          <div className="grid gap-3">
            <button onClick={() => setApp(null)} className="flex items-center gap-1 text-sm text-soft"><ChevronLeft size={16} /> Volver</button>
            <Card className="grid gap-3">
              <p className="flex items-center gap-2 font-semibold"><Lock size={18} className="text-accent" /> {lock.prompt}</p>
              <p className="text-sm text-soft">{lock.hint}</p>
              <Field label="Clave" value={code} onChange={(ev) => { setCode(ev.target.value); setWrong(false) }} className={wrong ? 'border-bad' : ''} autoCapitalize="none" />
              {wrong && <p className="text-sm text-bad">No es esa. Pregúntale a tu pareja qué ve en su lado.</p>}
              <Btn wide disabled={!code.trim()} onClick={() => {
                if (lock.answer.some((x) => normalize(x) === normalize(code))) { feel.ok(); setCode(''); void g.set((st) => ({ ...st, unlocked: [...new Set([...(st.unlocked ?? []), lock.id])] })) }
                else { feel.fail(); setWrong(true) }
              }}>Abrir</Btn>
            </Card>
          </div>
        )
        const list = entradasDe(a.id)
        return (
          <div className="grid gap-2">
            <button onClick={() => setApp(null)} className="flex items-center gap-1 text-sm text-soft"><ChevronLeft size={16} /> {a.name}</button>
            {!list.length && <Empty icon={<Search />} title="Aquí no hay nada todavía"><p>Puede que aparezca cuando sepan más.</p></Empty>}
            {list.map((e) => (
              <button key={e.id} onClick={() => abrir(e.id)} className={cx('rounded-2xl border p-4 text-left transition active:scale-[.99]', found.includes(e.id) ? 'border-line bg-card/60' : 'border-accent/40 bg-card')}>
                <p className="font-medium">{e.title}</p>
                <p className="text-sm text-soft">{e.when ?? ''}{found.includes(e.id) ? ' · visto' : ''}</p>
              </button>
            ))}
          </div>
        )
      })() : (
        <div className="grid grid-cols-3 gap-3">
          {mine.map((a) => {
            const I = ICONS[a.icon]
            const nuevos = entradasDe(a.id).filter((e) => !found.includes(e.id)).length
            return (
              <button key={a.id} onClick={() => { setApp(a.id); setCode(''); setWrong(false) }} className="relative grid gap-2 rounded-2xl border border-line bg-card p-3 text-center transition active:scale-95">
                <span className={cx('mx-auto grid size-12 place-items-center rounded-2xl bg-gradient-to-br shadow-lg', TONO[a.icon])}><I size={22} className="text-black/70" strokeWidth={2.2} /></span>
                <span className="text-xs font-medium leading-tight">{a.name}</span>
                {!abierta(a) && <Lock size={13} className="absolute right-2 top-2 text-soft" />}
                {abierta(a) && nuevos > 0 && <span className="absolute right-2 top-2 grid size-5 place-items-center rounded-full bg-accent text-[11px] font-bold text-on">{nuevos}</span>}
              </button>
            )
          })}
        </div>
      ))}

      {tab === 'libreta' && (
        <div className="grid gap-2">
          <p className="text-sm text-soft">Todo lo que han encontrado los dos. {found.length} de {c.entries.length}.</p>
          {!found.length && <Empty icon={<Notebook />} title="La libreta está en blanco"><p>Abre el teléfono y empieza a mirar.</p></Empty>}
          {c.entries.filter((e) => found.includes(e.id)).map((e) => (
            <div key={e.id} className="rounded-2xl border border-line bg-card p-3">
              <p className="flex items-center gap-2 text-sm"><Orb slot={e.side === 1 ? (g.cfg.primero ?? g.s.created_by) : (g.cfg.primero ?? g.s.created_by) === 1 ? 2 : 1} name={g.names[e.side === 1 ? 1 : 2]} size={18} /><b>{e.title}</b></p>
              <p className="mt-1 line-clamp-2 text-sm text-soft">{e.text ?? e.chat?.map((b) => b.t).join(' · ')}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'cruces' && (
        <div className="grid gap-3">
          <p className="text-sm text-soft">Dos cosas que por separado no dicen nada. Cuando tengan las piezas, el cruce se puede cerrar.</p>
          {c.links.map((l) => {
            const tengo = l.needs.filter((n) => tokens.has(n)).length
            const listo = tengo === l.needs.length
            const hecho = crossed.includes(l.id)
            if (hecho) return (
              <Card key={l.id} className="a-flip border-good/40">
                <p className="font-display text-lg font-semibold">{l.title}</p>
                <p className="mt-1 text-[15px] leading-relaxed">{l.text}</p>
              </Card>
            )
            return (
              <Card key={l.id} className={cx(listo && 'border-accent/50 bg-accent/10')}>
                <p className="text-sm text-soft">{listo ? 'Tienen todas las piezas' : `Les faltan piezas (${tengo} de ${l.needs.length})`}</p>
                {listo
                  ? <Btn wide className="mt-2" onClick={() => { feel.win(); void g.set((st) => ({ ...st, crossed: [...new Set([...(st.crossed ?? []), l.id])] })) }}><Link2 size={16} /> Cruzar</Btn>
                  : <p className="mt-1 text-sm">Sigan buscando.</p>}
              </Card>
            )
          })}
        </div>
      )}

      {tab === 'veredicto' && (
        <div className="grid gap-3">
          <p className="text-sm text-soft">Respondan los dos. No tienen por qué coincidir; se verá al final.</p>
          {crossed.length < 3 && <Card className="border-bad/40"><p className="text-sm">Van muy pronto: llevan {crossed.length} cruces de {c.links.length}. Pueden responder igual, pero se la juegan.</p></Card>}
          {c.verdicts.map((v) => {
            const mio = g.move(v.id)[g.me] as number | undefined
            return (
              <Card key={v.id} className="grid gap-2">
                <p className="font-medium">{v.q}</p>
                {v.options.map((o, i) => (
                  <button key={o} disabled={mio !== undefined} onClick={() => g.submit(v.id, i)}
                    className={cx('min-h-12 rounded-2xl border px-4 py-2 text-left text-[15px] transition active:scale-[.98]', mio === i ? 'border-accent bg-accent/20' : 'border-line bg-card')}>{o}</button>
                ))}
                {mio !== undefined && !g.both(v.id) && <Waiting g={g} />}
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
