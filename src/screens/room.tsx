import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { CalendarHeart, ChevronRight, Clock, Heart, Home, MailOpen, MessageCircle, Music, Play, Settings as Cog, Sparkles, Star, Wifi, WifiOff } from 'lucide-react'
import { Btn, Card, Chips, Empty, IconBtn, Orb, Sheet, Spinner, TopBar, cx, useTick } from '../ui/kit'
import { Lights, Scene } from '../ui/art'
import { useRoom } from '../lib/room'
import { ACTIVITIES, CATEGORIES, LEVELS, byId, inCat, type Category } from '../activities/registry'
import { ActivityScreen, Collection } from '../activities'
const MysteryPicker = lazy(() => import('../activities/mystery').then((m) => ({ default: m.MysteryPicker })))
const AdventurePicker = lazy(() => import('../activities/adventure').then((m) => ({ default: m.AdventurePicker })))
import { DateNightIntro, planDate } from '../activities/datenight'
import { NextDates } from '../activities/romantic'
import { Distance } from '../ui/distance'
const SavedArt = lazy(() => import('../activities/pintar').then((m) => ({ default: m.SavedArt })))
import { Chat } from './chat'
import { MusicSheet, Settings } from './settings'
import { clockIn, fmtDate, mmss, navigate, since } from '../lib/util'
import type { Level } from '../content/prompts'
import type { Mode, Theme } from '../theme'
import type { Slot } from '../lib/types'
import { feel } from '../lib/feel'

export type View =
  | { k: 'panel' } | { k: 'chat' } | { k: 'nosotros' } | { k: 'ajustes' }
  | { k: 'cat'; cat: Category } | { k: 'act'; id: string } | { k: 'ses'; id: string } | { k: 'col'; id: string }

export function Room({ view, theme, mode, onTheme, onMode }: { view: View; theme: Theme; mode: Mode; onTheme: (t: Theme) => void; onMode: (m: Mode) => void }) {
  const r = useRoom()
  const [music, setMusic] = useState(false)
  const [timer, setTimer] = useState(false)
  const base = `/r/${r.room.id}`
  const tabs = [
    { k: 'panel', t: 'Inicio', I: Home, to: base },
    { k: 'chat', t: 'Chat', I: MessageCircle, to: `${base}/chat` },
    { k: 'nosotros', t: 'Nosotros', I: Heart, to: `${base}/nosotros` },
    { k: 'ajustes', t: 'Ajustes', I: Cog, to: `${base}/ajustes` },
  ] as const

  const title = view.k === 'cat' ? CATEGORIES.find((c) => c.id === view.cat)?.title ?? ''
    : view.k === 'act' ? byId(view.id)?.title ?? ''
    : view.k === 'col' ? byId(view.id)?.title ?? ''
    : view.k === 'ses' ? r.sessions[view.id]?.title || 'Actividad' : ''

  return (
    <div className="sky min-h-dvh pb-24">
      <div className="mx-auto max-w-lg px-4">
        {title ? <TopBar title={title} onBack={() => history.length > 1 ? history.back() : navigate(base, true)} right={<Status />} />
          : <header className="safe-t flex items-center justify-between gap-2 pb-1"><Status /></header>}

        {r.room.timer && <TimerBar />}

        <main className="pt-1">
          {view.k === 'panel' && <Panel onMusic={() => setMusic(true)} onTimer={() => setTimer(true)} />}
          {view.k === 'chat' && <Chat />}
          {view.k === 'nosotros' && <Us />}
          {view.k === 'ajustes' && <Settings theme={theme} mode={mode} onTheme={onTheme} onMode={onMode} />}
          {view.k === 'cat' && <CategoryList cat={view.cat} />}
          {view.k === 'act' && <Launcher id={view.id} />}
          {view.k === 'col' && <Collection id={byId(view.id)!.collection!} onBack={() => navigate(base)} />}
          {view.k === 'ses' && <ActivityScreen sessionId={view.id} onDone={() => navigate(base)} />}
        </main>
      </div>

      <nav className="safe-b fixed inset-x-0 bottom-0 z-40 border-t border-line glass" aria-label="Secciones">
        <ul className="mx-auto grid max-w-lg grid-cols-4">
          {tabs.map(({ k, t, I, to }) => {
            const on = view.k === k
            return (
              <li key={k}>
                <button onClick={() => navigate(to, true)} aria-current={on ? 'page' : undefined}
                  className={cx('grid w-full justify-items-center gap-0.5 pt-2.5 text-[11px] font-medium transition', on ? 'text-accent' : 'text-soft')}>
                  <I size={22} strokeWidth={on ? 2.4 : 2} />{t}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      {music && r.room.music && <MusicSheet url={r.room.music.url} onClose={() => setMusic(false)} />}
      {timer && <TimerSheet onClose={() => setTimer(false)} />}
    </div>
  )
}

function Status() {
  const r = useRoom()
  const both = r.online[1] && r.online[2]
  // Un aviso corto cuando aparece al otro lado
  const was = useRef(both)
  useEffect(() => { if (both && !was.current) feel.arrive(); was.current = both }, [both])
  return (
    <span className={cx('ml-auto flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs font-medium', both ? 'text-good' : 'text-soft')}>
      {r.status === 'online' ? <Wifi size={14} /> : <WifiOff size={14} className="a-breathe" />}
      {r.status !== 'online' ? 'Reconectando' : both ? 'Los dos aquí' : `${r.partner ? r.partner.name + ' no está' : 'Falta tu pareja'}`}
    </span>
  )
}

function TimerBar() {
  const r = useRoom()
  const t = r.room.timer!
  const left = t.endsAt - r.now()
  useTick(500, left > -3000)
  if (left < -3000) return null
  return (
    <div className={cx('mb-3 flex items-center gap-3 rounded-2xl border px-4 py-2.5', left <= 0 ? 'border-bad bg-bad/15' : 'border-line bg-card')}>
      <Clock size={18} className={cx(left <= 0 ? 'text-bad' : 'text-accent', left > 0 && left < 10000 && 'a-breathe')} />
      <span className="flex-1 truncate text-sm">{left <= 0 ? '¡Se acabó el tiempo!' : t.label}</span>
      <span className="font-display text-lg font-bold tabular-nums">{mmss(Math.max(0, left))}</span>
      <button onClick={() => void r.guard(r.patchRoom({ timer: null }))} className="text-sm text-soft underline">Quitar</button>
    </div>
  )
}

function TimerSheet({ onClose }: { onClose: () => void }) {
  const r = useRoom()
  const [label, setLabel] = useState('Nuestro turno')
  return (
    <Sheet title="Temporizador compartido" onClose={onClose}>
      <p className="mb-4 text-soft">Corre igual en los dos teléfonos.</p>
      <input value={label} maxLength={40} onChange={(e) => setLabel(e.target.value)} aria-label="Para qué es"
        className="mb-4 min-h-13 w-full rounded-2xl border border-line bg-card px-4 outline-none focus:border-accent" />
      <div className="grid grid-cols-3 gap-2 pb-2">
        {[1, 2, 3, 5, 10, 15].map((m) => (
          <Btn key={m} look="soft" onClick={() => { void r.guard(r.patchRoom({ timer: { endsAt: r.now() + m * 60000, total: m * 60000, label: label.trim() || 'Temporizador' } })); onClose() }}>{m} min</Btn>
        ))}
      </div>
    </Sheet>
  )
}

function Panel({ onMusic, onTimer }: { onMusic: () => void; onTimer: () => void }) {
  const r = useRoom()
  const base = `/r/${r.room.id}`
  const active = r.room.active_session ? r.sessions[r.room.active_session] : null
  useTick(30000)
  return (
    <div className="grid gap-5">
      <section className="grid gap-2">
        <Lights a={r.online[r.me.slot]} b={r.online[r.me.slot === 1 ? 2 : 1]} className="-mx-2 h-24 w-[calc(100%+1rem)]" />
        <h1 className="text-center font-display text-3xl font-bold">{r.room.name}</h1>
        <div className="flex items-center justify-center gap-5 text-sm text-soft">
          {([r.me.slot, r.me.slot === 1 ? 2 : 1] as Slot[]).map((s) => {
            const m = s === r.me.slot ? r.me : r.partner
            return (
              <span key={s} className="flex items-center gap-2">
                <Orb slot={s} name={r.names[s]} size={30} dim={!r.online[s]} />
                <span className="grid leading-tight"><b className="text-ink">{s === r.me.slot ? 'Tú' : (m?.name ?? 'Sin invitar')}</b>
                  <span>{m ? `${clockIn(m.tz, r.now())} · ${m.points} pts` : '—'}</span>
                  {s !== r.me.slot && m && !r.online[s] && m.last_seen && <span className="text-xs">estuvo {since(m.last_seen)}</span>}</span>
              </span>
            )
          })}
        </div>
      </section>

      <News />

      {!r.partner && (
        <Card className="grid gap-3 border-accent/40 bg-accent/10">
          <p className="font-display text-xl font-semibold">Falta invitar a tu pareja</p>
          <p className="text-sm text-soft">Compártele el código <b className="tracking-widest text-accent">{r.room.code}</b> o mándale el enlace. Mientras tanto puedes mirar las actividades.</p>
          <Btn wide onClick={() => navigate(`${base}/ajustes`, true)}>Ver cómo invitarla</Btn>
        </Card>
      )}

      <NextDates />

      {!!r.partner && <Distance />}

      {active && (
        <button onClick={() => navigate(`${base}/s/${active.id}`)} className="flex items-center gap-3 rounded-3xl border border-accent/50 bg-accent/10 p-4 text-left transition active:scale-[.99]">
          <Play size={20} className="shrink-0 text-accent" />
          <span className="min-w-0 flex-1"><span className="block font-semibold">Continúen: {active.title}</span><span className="block text-sm text-soft">Quedó a medias</span></span>
          <ChevronRight size={18} className="text-soft" />
        </button>
      )}

      <section className="grid gap-3">
        <h2 className="text-xl font-semibold">Nuestras citas</h2>
        <button onClick={() => navigate(`${base}/a/datenight`)} className="overflow-hidden rounded-3xl border border-line text-left transition active:scale-[.99]">
          <Scene id="date" className="h-24 w-full object-cover" />
          <div className="bg-card p-4"><p className="font-display text-xl font-semibold">Date Night</p><p className="mt-1 text-sm text-soft">Una cita completa de 15 a 90 minutos, organizada sola</p></div>
        </button>
        <div className="grid grid-cols-2 gap-3">
          {CATEGORIES.map((c) => (
            <button key={c.id} onClick={() => navigate(`${base}/c/${c.id}`)} className="overflow-hidden rounded-3xl border border-line text-left transition active:scale-[.98]">
              <Scene id={c.scene} className="h-20 w-full object-cover" />
              <div className="bg-card p-3"><p className="font-semibold leading-tight">{c.title}</p><p className="mt-1 text-xs text-soft">{c.blurb}</p></div>
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-2 gap-2">
        <Btn look="soft" onClick={onTimer}><Clock size={16} /> Temporizador</Btn>
        {r.room.music ? <Btn look="soft" onClick={onMusic}><Music size={16} /> Música</Btn>
          : <Btn look="soft" onClick={() => navigate(`${base}/ajustes`, true)}><Music size={16} /> Poner música</Btn>}
      </div>
    </div>
  )
}

/** Lo que ocurrió mientras no estabas. */
function News() {
  const r = useRoom()
  const n = r.news
  if (!n.any) return null
  const lines = [
    ...n.opened.map((o) => ({ icon: true, t: `Se abrió ${o.title.toLowerCase().startsWith('una') || o.title.toLowerCase().startsWith('la') ? o.title.toLowerCase() : '«' + o.title + '»'}` })),
    ...(n.messages ? [{ t: n.messages === 1 ? 'Te escribió un mensaje' : `Te escribió ${n.messages} mensajes` }] : []),
    ...n.activities.map((a) => ({ t: `Empezó ${a}` })),
    ...n.items.map((i) => ({ t: i[0].toUpperCase() + i.slice(1) })),
  ]
  return (
    <Card className="a-fade grid gap-3 border-accent/40 bg-accent/10">
      <p className="font-display text-lg font-semibold">Mientras no estabas</p>
      <ul className="grid gap-1.5 text-[15px]">
        {lines.map((l, i) => (
          <li key={i} className="flex items-start gap-2">
            {'icon' in l ? <MailOpen size={17} className="mt-0.5 shrink-0 text-accent" /> : <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />}
            <span>{l.t}</span>
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        {!!n.opened.length && <Btn look="soft" className="flex-1" onClick={() => { r.clearNews(); navigate(`/r/${r.room.id}/k/${r.items.find((x) => x.id === n.opened[0].id)?.kind === 'capsule' ? 'capsule' : 'letters'}`) }}>Leerla</Btn>}
        {!!n.messages && <Btn look="soft" className="flex-1" onClick={() => { r.clearNews(); navigate(`/r/${r.room.id}/chat`, true) }}>Ver el chat</Btn>}
        <Btn look="plain" className={n.opened.length || n.messages ? '' : 'flex-1'} onClick={r.clearNews}>Listo</Btn>
      </div>
    </Card>
  )
}

function CategoryList({ cat }: { cat: Category }) {
  const r = useRoom()
  const base = `/r/${r.room.id}`
  const list = inCat(cat)
  return (
    <div className="grid gap-3">
      <p className="text-soft">{CATEGORIES.find((c) => c.id === cat)?.blurb}</p>
      {list.map((a) => {
        const fav = r.me.favorites.includes(a.id)
        return (
          <div key={a.id} className="flex items-center gap-2 rounded-3xl border border-line bg-card pr-2">
            <button onClick={() => navigate(`${base}/${a.collection ? 'k' : 'a'}/${a.id}`)} className="min-w-0 flex-1 p-4 text-left">
              <p className="font-semibold">{a.title}</p>
              <p className="mt-0.5 text-sm text-soft">{a.blurb}</p>
              <p className="mt-1 text-xs text-accent">{a.minutes} min{a.levels ? ' · tiene niveles' : ''}</p>
            </button>
            <IconBtn label={fav ? 'Quitar de favoritos' : 'Añadir a favoritos'} className={fav ? 'text-accent' : 'text-soft'}
              onClick={() => void r.guard(r.patchMe({ favorites: fav ? r.me.favorites.filter((x) => x !== a.id) : [...r.me.favorites, a.id] }))}>
              <Star size={20} fill={fav ? 'currentColor' : 'none'} />
            </IconBtn>
          </div>
        )
      })}
    </div>
  )
}

/** Ajustes previos de una actividad y arranque. */
function Launcher({ id }: { id: string }) {
  const r = useRoom()
  const a = byId(id)!
  const [level, setLevel] = useState<Level>('media')
  const [rounds, setRounds] = useState(0)
  const [minutes, setMinutes] = useState(45)
  const [busy, setBusy] = useState(false)
  const custom = useMemo(() => r.items.filter((x) => x.kind === 'question').map((x) => String(x.body?.text ?? '')).filter(Boolean), [r.items])

  const launch = async (extra?: Record<string, unknown>) => {
    setBusy(true)
    const spec = a.id === 'datenight'
      ? { kind: 'datenight', title: `Date Night · ${minutes} min`, config: { minutes, level, stages: await planDate(minutes, level) }, state: { at: 0, children: {} } }
      : a.picker === 'mystery' ? { kind: 'mystery', title: (await import('../content/mysteries')).mysteries.find((m) => m.id === (extra as any)?.mystery)?.title ?? a.title, config: {}, state: { found: [], asked: [] } }
      : a.picker === 'adventure' ? { kind: 'adventure', title: (await import('../content/adventures')).adventures.find((x) => x.id === (extra as any)?.adventure)?.title ?? a.title, config: {}, state: {} }
      : await a.build!({ level, custom, rounds, mem: r.mem })
    const s = await r.guard(r.start(spec.kind, spec.title || a.title, { ...spec.config, ...extra, aid: a.id, opt: { level, rounds } }, spec.state))
    setBusy(false)
    if (s) navigate(`/r/${r.room.id}/s/${s.id}`, true)
  }

  if (a.picker) {
    return (
      <div className="grid gap-4">
        <p className="text-soft">Elijan uno. Los dos lo juegan a la vez desde sus teléfonos.</p>
        <Suspense fallback={<Spinner label="Cargando" />}>
          {a.picker === 'mystery'
            ? <MysteryPicker onPick={(m) => void launch({ mystery: m, seed: Date.now() % 1e9 })} />
            : <AdventurePicker onPick={(x) => void launch({ adventure: x, seed: Date.now() % 1e9 })} />}
        </Suspense>
        {busy && <Spinner label="Abriendo el caso" />}
      </div>
    )
  }

  if (a.id === 'custom' && !custom.length) {
    return <Empty icon={<Sparkles />} title="Todavía no hay preguntas suyas">
      <Btn className="mt-3" onClick={() => navigate(`/r/${r.room.id}/k/questionbank`)}>Crear la primera</Btn>
    </Empty>
  }

  return (
    <div className="grid gap-5">
      {a.id === 'datenight' ? <DateNightIntro minutes={minutes} /> : <p className="text-soft">{a.blurb}</p>}

      {a.id === 'datenight' && (
        <div className="grid gap-2">
          <span className="text-sm font-medium text-soft">Duración</span>
          <Chips label="Duración" value={minutes} onChange={setMinutes} options={[15, 30, 45, 60, 90].map((m) => ({ v: m, t: `${m} min` }))} />
        </div>
      )}
      {(a.levels || a.id === 'datenight') && (
        <div className="grid gap-2">
          <span className="text-sm font-medium text-soft">Intensidad</span>
          <Chips label="Intensidad" value={level} onChange={setLevel} options={LEVELS} />
          <p className="text-xs text-soft">{level === 'suave' ? 'Para reír y calentar motores.' : level === 'media' ? 'Equilibrada: personal pero cómoda.' : 'Preguntas que desnudan. Solo si los dos quieren.'}</p>
        </div>
      )}
      {!!a.build && a.id !== 'datenight' && a.id !== 'memory' && a.id !== 'words' && a.id !== 'twotruths' && (
        <div className="grid gap-2">
          <span className="text-sm font-medium text-soft">Rondas</span>
          <Chips label="Rondas" value={rounds} onChange={setRounds} options={[{ v: 0, t: 'Normal' }, { v: 4, t: 'Cortita' }, { v: 10, t: 'Larga' }, { v: 16, t: 'Maratón' }]} />
        </div>
      )}
      {!r.partner && <Card className="border-accent/40 bg-accent/10"><p className="text-sm">Puedes empezar, pero las respuestas de tu pareja esperarán a que entre en la sala.</p></Card>}
      <Btn wide busy={busy} onClick={() => launch()}><Play size={18} /> Empezar</Btn>
    </div>
  )
}

/** Nosotros: favoritos, cosas guardadas e historial. */
function Us() {
  const r = useRoom()
  const base = `/r/${r.room.id}`
  const [tab, setTab] = useState<'guardado' | 'historial'>('guardado')
  const favs = ACTIVITIES.filter((a) => r.me.favorites.includes(a.id))
  const saved = r.items.filter((x) => ['plan', 'story', 'memory', 'dream'].includes(x.kind))
  const history = Object.values(r.sessions).filter((s) => s.status === 'done' && !s.parent_id).sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 25)

  return (
    <div className="grid gap-5">
      {!!favs.length && (
        <section className="grid gap-2">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><Star size={18} className="text-accent" /> Favoritos</h2>
          <div className="flex gap-2 overflow-x-auto no-bar pb-1">
            {favs.map((a) => (
              <button key={a.id} onClick={() => navigate(`${base}/${a.collection ? 'k' : 'a'}/${a.id}`)}
                className="w-40 shrink-0 rounded-2xl border border-line bg-card p-3 text-left text-sm font-medium">{a.title}</button>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-2 gap-2">
        {([['guardado', 'Guardado'], ['historial', 'Historial']] as const).map(([k, t]) => (
          <button key={k} onClick={() => setTab(k)} className={cx('min-h-12 rounded-2xl border font-semibold transition', tab === k ? 'border-accent bg-accent/15' : 'border-line bg-card text-soft')}>{t}</button>
        ))}
      </div>

      {tab === 'guardado' ? (
        <div className="grid gap-3">
          <div className="grid grid-cols-2 gap-2">
            {ACTIVITIES.filter((a) => a.collection).map((a) => (
              <button key={a.id} onClick={() => navigate(`${base}/k/${a.id}`)} className="rounded-2xl border border-line bg-card p-3 text-left">
                <CalendarHeart size={16} className="mb-1 text-accent" /><p className="text-sm font-semibold leading-tight">{a.title}</p>
              </button>
            ))}
          </div>
          {!saved.length ? <Empty icon={<Heart />} title="Aún no han guardado nada"><p>Los planes, historias y recuerdos aparecerán aquí.</p></Empty> : saved.map((it) => (
            <Card key={it.id} className="grid gap-1">
              <p className="text-xs text-soft">{it.kind === 'plan' ? 'Plan' : it.kind === 'story' ? 'Historia' : it.kind === 'memory' ? 'Recuerdo' : 'Sueño'} · {fmtDate(it.created_at, { day: 'numeric', month: 'short' })}</p>
              {it.body?.title && <p className="font-display text-lg font-semibold">{it.body.title}</p>}
              {it.body?.text && <p className="line-clamp-4 whitespace-pre-wrap text-sm text-soft">{it.body.text}</p>}
              {Array.isArray(it.body?.lines) && <ul className="text-sm text-soft">{it.body.lines.slice(0, 4).map((l: any, n: number) => <li key={n}>· {l.same ? l.a : `${l.a} / ${l.b}`}</li>)}</ul>}
              {it.body?.art && <Suspense fallback={null}><SavedArt art={it.body.art} /></Suspense>}
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-2">
          {!history.length ? <Empty icon={<Sparkles />} title="Todavía no han terminado nada"><p>Cada actividad terminada se guarda aquí.</p></Empty> : history.map((s) => (
            <div key={s.id} className="rounded-2xl border border-line bg-card p-4">
              <p className="font-semibold">{s.title}</p>
              <p className="text-sm text-soft">{fmtDate(s.created_at, { day: 'numeric', month: 'long' })}{s.summary ? ` · ${s.summary}` : ''}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
