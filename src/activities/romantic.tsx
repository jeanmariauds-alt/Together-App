import { useState } from 'react'
import { CalendarHeart, Check, Gift, ImagePlus, Lock, LockOpen, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react'
import { Area, Btn, Card, Choice, Confirm, Empty, Field, IconBtn, Orb, Sheet, cx } from '../ui/kit'
import { Done, Next, Pair, Prompt, Stage, Waiting , step } from './shared'
import { useRoom, uploadPhoto, usePhoto, removePhoto } from '../lib/room'
import type { Game } from '../lib/room'
import type { Item, ItemKind, Slot } from '../lib/types'
import { daysUntil, fmtDate, isoDay, localDay, nextOccurrence, today } from '../lib/util'
import type { PlanStep } from '../content/prompts'

/** Diseñar una cita o un viaje: se vota cada decisión y queda guardado. */
export function Planner({ g }: { g: Game }) {
  const steps: PlanStep[] = g.cfg.items ?? []
  const i: number = g.st.i ?? 0
  const k = `r${i}`
  const r = useRoom()
  const both = g.both(k)
  const last = i >= steps.length - 1
  const [saved, setSaved] = useState(false)

  if (g.s.status === 'done') {
    const lines = steps.map((s, n) => ({ q: s.q, a: g.move(`r${n}`)[g.me], b: g.move(`r${n}`)[g.you] }))
    return (
      <Done g={g}>
        <Card className="grid gap-3">
          <Sparkles className="text-accent" />
          <h3 className="text-2xl font-semibold">{g.s.title}</h3>
          {lines.map((l, n) => (
            <div key={n} className="border-t border-line pt-3 first:border-0 first:pt-0">
              <p className="text-sm text-soft">{l.q}</p>
              {l.a === l.b ? <p className="font-medium text-accent">{steps[n].o[l.a as number] ?? '—'}</p>
                : <p className="font-medium">{steps[n].o[l.a as number] ?? '—'} <span className="text-soft">/ {steps[n].o[l.b as number] ?? '—'}</span></p>}
            </div>
          ))}
          {!saved && <Btn wide look="soft" onClick={async () => {
            await r.guard(r.addItem('plan', { title: g.s.title, lines: lines.map((l, n) => ({ q: l.q, a: steps[n].o[l.a as number] ?? '', b: steps[n].o[l.b as number] ?? '', same: l.a === l.b })) }))
            setSaved(true)
          }}>Guardar el plan</Btn>}
          {saved && <p className="text-center text-sm text-good">Guardado en Nuestras cosas.</p>}
        </Card>
      </Done>
    )
  }
  if (!steps[i]) return null
  const mine = g.move(k)[g.me] as number | undefined
  return (
    <Stage step={i} of={steps.length} hint="Cuando coincidan, queda decidido. Cuando no, quedan las dos versiones.">
      <Prompt small>{steps[i].q}</Prompt>
      <div className="grid gap-2">
        {steps[i].o.map((t, n) => (
          <Choice key={n} disabled={mine !== undefined} on={mine === n} tone={both && g.move(k)[1] === n && g.move(k)[2] === n ? 'good' : undefined} onClick={() => g.submit(k, n)}>
            <span className="flex items-center justify-between gap-3">{t}{both && g.move(k)[g.you] === n && <Orb slot={g.you} name={g.youName} size={24} />}</span>
          </Choice>
        ))}
      </div>
      {mine !== undefined && !both && <Waiting g={g} />}
      {both && <Next onNext={() => (last ? g.finish(g.s.title) : step(g, i))} last={last} />}
    </Stage>
  )
}

/** Sorpresa final: una propuesta para hacer ahora mismo. */
export function Surprise({ g }: { g: Game }) {
  const text: string = g.cfg.text ?? ''
  return (
    <div className="grid gap-4">
      <Card className="a-pop bg-accent/10 grid justify-items-center gap-3 text-center">
        <Gift className="text-accent" size={28} />
        <p className="font-display text-[22px] font-semibold leading-tight">{text}</p>
      </Card>
      {g.s.status === 'done' ? <Done g={g}><p className="text-center text-soft">Hecho. Guarden el momento.</p></Done> : <Btn wide onClick={() => g.finish(text)}>Lo hicimos</Btn>}
    </div>
  )
}

/** Noche de confesiones: por turnos, en voz alta, con una pregunta por ronda. */
export function Confessions({ g }: { g: Game }) {
  const items: string[] = g.cfg.items ?? []
  const i: number = g.st.i ?? 0
  const k = `r${i}`
  const [text, setText] = useState('')
  const last = i >= items.length - 1
  if (g.s.status === 'done') return <Done g={g}><Card><p className="text-soft">Lo que se dijo aquí, se queda aquí.</p></Card></Done>
  const mine = g.move(k)[g.me]
  return (
    <Stage step={i} of={items.length} hint="Los dos escriben. Se revela a la vez.">
      <Prompt>{items[i]}</Prompt>
      {mine === undefined ? (
        <div className="grid gap-2">
          <textarea rows={4} value={text} maxLength={800} onChange={(e) => setText(e.target.value)} placeholder="Escríbelo aquí. Nadie más lo verá."
            className="w-full resize-none rounded-2xl border border-line bg-card px-4 py-3 outline-none focus:border-accent" />
          <Btn wide disabled={!text.trim()} onClick={() => { void g.submit(k, text.trim()); setText('') }}>Confesar</Btn>
        </div>
      ) : g.both(k) ? <Pair g={g} k={k} /> : <Waiting g={g} />}
      {g.both(k) && <Next onNext={() => (last ? g.finish('Noche de confesiones') : step(g, i))} last={last} />}
    </Stage>
  )
}

// ---------------------------------------------------------------------------
// Colecciones guardadas en la sala (no necesitan partida)
// ---------------------------------------------------------------------------
export type CollectionId = 'dream' | 'memory' | 'letter' | 'capsule' | 'date' | 'question'

const COPY: Record<CollectionId, { title: string; add: string; empty: string; hint: string }> = {
  dream: { title: 'Lista de sueños', add: 'Añadir un sueño', empty: 'Aún no hay sueños escritos', hint: 'Cosas por hacer juntos. Marquen las que ya cumplieron.' },
  memory: { title: 'Recuerdos favoritos', add: 'Guardar un recuerdo', empty: 'Todavía no han guardado recuerdos', hint: 'Un momento, una foto, la fecha si la recuerdan.' },
  letter: { title: 'Cartas selladas', add: 'Escribir una carta', empty: 'No hay cartas esperando', hint: 'Se abre sola en la fecha que elijas. Ni tú puedes adelantarla.' },
  capsule: { title: 'Cápsula del tiempo', add: 'Añadir a la cápsula', empty: 'La cápsula está vacía', hint: 'Lo que escriban ahora se abrirá dentro de meses o años.' },
  date: { title: 'Fechas especiales', add: 'Añadir una fecha', empty: 'No hay fechas guardadas', hint: 'Aniversarios y cumpleaños, con su cuenta atrás.' },
  question: { title: 'Preguntas propias', add: 'Crear una pregunta', empty: 'No han creado preguntas', hint: 'Aparecerán en el juego de preguntas personalizadas.' },
}

export function Collection({ id, onBack }: { id: CollectionId; onBack: () => void }) {
  const r = useRoom()
  const [open, setOpen] = useState(false)
  const [del, setDel] = useState<string | null>(null)
  const copy = COPY[id]
  const mine = r.items.filter((x) => x.kind === id)
  const sealed = r.sealed.filter((x) => x.kind === id)
  return (
    <div className="grid gap-4">
      <p className="text-soft">{copy.hint}</p>
      <Btn wide look="soft" onClick={() => setOpen(true)}><Plus size={18} /> {copy.add}</Btn>

      {sealed.map((s) => (
        <Card key={s.id} className="flex items-center gap-3 border-dashed">
          <Lock size={18} className="shrink-0 text-accent" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{s.title || (s.kind === 'letter' ? 'Carta sellada' : 'Cápsula sellada')}</p>
            <p className="text-sm text-soft">Se abre el {fmtDate(s.unlock_at)} · faltan {Math.max(0, daysUntil(new Date(s.unlock_at)))} días</p>
          </div>
          {s.slot === r.me.slot && <IconBtn label="Borrar" onClick={() => setDel(s.id)} className="text-soft"><Trash2 size={18} /></IconBtn>}
        </Card>
      ))}

      {!mine.length && !sealed.length && <Empty icon={<Sparkles />} title={copy.empty}><p>{copy.add} para empezar.</p></Empty>}
      {mine.map((it) => <Entry key={it.id} item={it} kind={id} onDelete={() => setDel(it.id)} />)}

      {open && <Composer id={id} onClose={() => setOpen(false)} />}
      {del && <Confirm title="Borrar" text="Se borra para los dos y no se puede recuperar." action="Borrar" onClose={() => setDel(null)}
        onYes={() => { const it = r.items.find((x) => x.id === del); if (it?.body?.photo) void removePhoto(it.body.photo); void r.guard(r.deleteItem(del)) }} />}
      <Btn wide look="plain" onClick={onBack}>Volver</Btn>
    </div>
  )
}

function Entry({ item, kind, onDelete }: { item: Item; kind: CollectionId; onDelete: () => void }) {
  const r = useRoom()
  const photo = usePhoto(item.body?.photo)
  const b = item.body ?? {}
  const [edit, setEdit] = useState<string | null>(null)
  // Las preguntas y los sueños se pueden corregir; las cartas selladas no
  const editable = kind === 'question' || kind === 'dream'
  const mineSlot = item.slot as Slot
  const when = kind === 'date' && b.date ? nextOccurrence(b.date, !!b.yearly) : null
  const left = when ? daysUntil(when) : 0
  return (
    <Card className={cx('grid gap-2', b.done && 'opacity-60')}>
      <div className="flex items-start gap-3">
        <Orb slot={mineSlot} name={r.names[mineSlot]} size={28} />
        <div className="min-w-0 flex-1">
          {kind === 'date' ? (
            <>
              <p className="font-display text-lg font-semibold">{b.title}</p>
              <p className="text-sm text-accent">{left === 0 ? '¡Es hoy!' : left > 0 ? `Faltan ${left} días · ${fmtDate(when!)}` : fmtDate(localDay(b.date))}</p>
            </>
          ) : (
            <>
              {b.title && <p className="font-display text-lg font-semibold">{b.title}</p>}
              {b.text && edit === null && <p className="whitespace-pre-wrap break-words">{b.text}</p>}
              {item.unlock_at && <p className="mt-1 flex items-center gap-1.5 text-sm text-good"><LockOpen size={14} /> Abierta el {fmtDate(item.unlock_at)}</p>}
              {b.when && <p className="text-sm text-soft">{b.when}</p>}
            </>
          )}
        </div>
        <span className="-mr-2 -mt-2 flex shrink-0">
          {editable && edit === null && <IconBtn label="Editar" onClick={() => setEdit(String(b.text ?? ''))} className="text-soft"><Pencil size={17} /></IconBtn>}
          {(mineSlot === r.me.slot || kind === 'dream' || kind === 'question') && <IconBtn label="Borrar" onClick={onDelete} className="text-soft"><Trash2 size={18} /></IconBtn>}
        </span>
      </div>
      {edit !== null && (
        <div className="grid gap-2">
          <textarea rows={3} value={edit} maxLength={2000} onChange={(e) => setEdit(e.target.value)} autoFocus
            className="w-full resize-none rounded-2xl border border-line bg-card px-4 py-3 outline-none focus:border-accent" />
          <div className="grid grid-cols-2 gap-2">
            <Btn disabled={!edit.trim()} onClick={async () => { await r.guard(r.editItem(item.id, { ...b, text: edit.trim() })); setEdit(null) }}><Check size={16} /> Guardar</Btn>
            <Btn look="plain" onClick={() => setEdit(null)}>Cancelar</Btn>
          </div>
        </div>
      )}
      {photo && <img src={photo} alt="" loading="lazy" className="w-full rounded-2xl" />}
      {kind === 'dream' && (
        <Choice on={!!b.done} onClick={() => void r.guard(r.editItem(item.id, { ...b, done: !b.done }))}>
          <span className="text-sm">{b.done ? 'Cumplido ✓' : 'Marcar como cumplido'}</span>
        </Choice>
      )}
    </Card>
  )
}

function Composer({ id, onClose }: { id: CollectionId; onClose: () => void }) {
  const r = useRoom()
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [date, setDate] = useState(isoDay(new Date(today().getTime() + 30 * 864e5)))
  const [yearly, setYearly] = useState(true)
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const needsDate = id === 'letter' || id === 'capsule'
  const copy = COPY[id]

  const save = async () => {
    setBusy(true)
    try {
      let photo: string | undefined
      if (file) photo = await uploadPhoto(r.room.id, file)
      const body: Record<string, unknown> = {}
      if (title.trim()) body.title = title.trim()
      if (text.trim()) body.text = text.trim()
      if (photo) body.photo = photo
      if (id === 'date') { body.date = date; body.yearly = yearly; body.title = title.trim() || 'Fecha especial' }
      await r.addItem(id as ItemKind, body, needsDate ? localDay(date).toISOString() : undefined)
      onClose()
    } catch (e) { r.toast(e instanceof Error && e.message === 'bad_image' ? 'No se pudo leer esa imagen.' : 'No se pudo guardar. Inténtalo otra vez.') }
    setBusy(false)
  }

  return (
    <Sheet title={copy.add} onClose={onClose}>
      <div className="grid gap-4 pb-2">
        {(id === 'date' || id === 'letter' || id === 'memory') && <Field label={id === 'date' ? 'Qué se celebra' : 'Título'} value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} placeholder={id === 'date' ? 'Nuestro aniversario' : 'Ponle un nombre'} />}
        {id !== 'date' && <Area label={id === 'question' ? 'Tu pregunta' : 'Escribe aquí'} value={text} maxLength={2000} rows={id === 'letter' || id === 'capsule' ? 7 : 4} onChange={(e) => setText(e.target.value)}
          placeholder={id === 'letter' ? 'Una carta para abrir más adelante…' : id === 'question' ? '¿Qué te gustaría preguntarme?' : 'Cuéntalo'} />}
        {id === 'date' && <><Field label="Fecha" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <Choice on={yearly} onClick={() => setYearly((v) => !v)}><span className="text-sm">Se repite cada año</span></Choice></>}
        {needsDate && <Field label="Se abre el" type="date" min={isoDay(new Date(today().getTime() + 864e5))} value={date} onChange={(e) => setDate(e.target.value)} hint="Hasta esa fecha, ni tu pareja ni tú pueden leerla." />}
        {(id === 'memory' || id === 'dream') && (
          <label className="flex min-h-13 cursor-pointer items-center gap-3 rounded-2xl border border-line bg-card px-4">
            <ImagePlus size={20} className="text-accent" /><span className="flex-1 truncate text-soft">{file ? file.name : 'Añadir una foto (opcional)'}</span>
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </label>
        )}
        <Btn wide busy={busy} disabled={id === 'date' ? !title.trim() : !text.trim() && !title.trim() && !file} onClick={save}>Guardar</Btn>
      </div>
    </Sheet>
  )
}

/** Resumen de fechas para el panel. */
export function NextDates() {
  const r = useRoom()
  const list = r.items.filter((x) => x.kind === 'date' && x.body?.date)
    .map((x) => ({ title: x.body.title as string, at: nextOccurrence(x.body.date, !!x.body.yearly) }))
    .sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, 2)
  if (!list.length) return null
  return (
    <div className="flex gap-2 overflow-x-auto no-bar">
      {list.map((d, i) => (
        <span key={i} className="flex shrink-0 items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-sm">
          <CalendarHeart size={15} className="text-two" />{d.title}: {daysUntil(d.at) === 0 ? 'hoy' : `${daysUntil(d.at)} días`}
        </span>
      ))}
    </div>
  )
}
