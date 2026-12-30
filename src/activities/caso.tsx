import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ChevronRight, Lock, Play, Pin, Smartphone, Laptop, DoorOpen } from 'lucide-react'
import { Btn, Card, cx, Orb, useTick } from '../ui/kit'
import { ICONO, TONO } from '../ui/iconos-caso'
import { Corcho, Fijar, type Tablero } from './corcho'
import { useRoom } from '../lib/room'
import type { Game } from '../lib/room'
import type { Slot } from '../lib/types'
import { Done } from './shared'
import { feel } from '../lib/feel'
import { normalize } from '../lib/util'
import { casoFinde } from '../content/case-finde'
import { casoFaro } from '../content/case-faro'
import { casoTeatro } from '../content/case-teatro'
import { casoInvernadero } from '../content/case-invernadero'
import type { CaseApp, Entry, PhoneCase, Side } from '../content/case-format'

const CASOS: Record<string, PhoneCase> = { finde: casoFinde, faro: casoFaro, teatro: casoTeatro, invernadero: casoInvernadero }


interface Estado {
  fichas?: string[]
  abiertos?: string[]
  restaurados?: string[]
  sonando?: { id: string; t0: number } | null
  pidiendo?: { lock: string; de: Side } | null
  fase?: 'investigar' | 'veredicto'
  respuestas?: Partial<Record<Slot, number[]>>
}

export function Caso({ g }: { g: Game }) {
  const r = useRoom()
  const caso = CASOS[String(g.cfg.caso ?? 'finde')] ?? casoFinde
  const st: Estado = g.st ?? {}
  const fichas = useMemo(() => new Set(st.fichas ?? []), [st.fichas])
  const abiertos = useMemo(() => new Set(st.abiertos ?? []), [st.abiertos])
  const lado: Side = g.me === g.s.created_by ? 1 : 2
  const [app, setApp] = useState<string | null>(null)
  const [pieza, setPieza] = useState<string | null>(null)
  const [teclado, setTeclado] = useState('')
  const [fallo, setFallo] = useState('')
  const [vista, setVista] = useState<'aparato' | 'tablero'>('aparato')

  const mias = caso.apps.filter((a) => a.side === lado)
  const dar = (nuevas: string[]) => {
    const faltan = nuevas.filter((f) => !fichas.has(f))
    if (!faltan.length) return
    void g.set((x) => ({ ...x, fichas: [...new Set([...(x.fichas ?? []), ...faltan])] }))
  }
  const abrir = (e: Entry) => {
    setPieza(e.id)
    if (!abiertos.has(e.id)) void g.set((x) => ({ ...x, abiertos: [...new Set([...(x.abiertos ?? []), e.id])] }))
    if (e.gives?.length) dar(e.gives)
    feel.tap()
  }

  const visible = (e: Entry) => (e.needs ?? []).every((n) => fichas.has(n))
  const piezasDe = (appId: string) => caso.entries.filter((e) => e.app === appId && e.side === lado && visible(e))

  // Cruces: aparecen solos cuando se tienen las dos mitades
  const cruces = caso.links.filter((l) => l.needs.every((n) => fichas.has(n)))
  useEffect(() => {
    const nuevas = cruces.flatMap((l) => l.gives ?? []).filter((f) => !fichas.has(f))
    if (nuevas.length) dar(nuevas)
  }) // eslint-disable-line

  const total = caso.entries.filter((e) => e.side === lado).length
  const vistas = caso.entries.filter((e) => e.side === lado && abiertos.has(e.id)).length

  if (g.s.status === 'done') return <Done g={g}><Final g={g} caso={caso} /></Done>
  if (st.fase === 'veredicto') return <Veredicto g={g} caso={caso} />

  const nombreEscena = caso.escena?.[lado] ?? (lado === 1 ? 'El teléfono' : 'El portátil')
  const esTelefono = caso.reloj !== false && lado === 1
  const esPortatil = caso.reloj !== false && lado === 2
  const fijadas = ((g.st ?? {}) as Tablero).chinchetas?.length ?? 0

  // ——— Lo que se ve dentro del aparato ———
  let dentro: React.ReactNode
  if (pieza) {
    const e = caso.entries.find((x) => x.id === pieza)!
    dentro = (
      <Pantalla titulo={e.title} sub={e.when} cara={e.cara} atras={() => setPieza(null)}>
        <Contenido g={g} e={e} dar={dar} />
        <div className="flex justify-center pt-1"><Fijar g={g} e={e} lado={lado} /></div>
      </Pantalla>
    )
  } else if (app) {
    const a = caso.apps.find((x) => x.id === app)!
    const cerrada = a.lock && !fichas.has(caso.locks.find((l) => l.id === a.lock)!.gives[0])
    dentro = (
      <Pantalla titulo={a.name} atras={() => { setApp(null); setFallo('') }}>
        {cerrada ? (
          <Candado g={g} caso={caso} lockId={a.lock!} lado={lado} fichas={fichas}
            teclado={teclado} setTeclado={setTeclado} fallo={fallo} setFallo={setFallo} dar={dar} />
        ) : (
          <Lista piezas={piezasDe(a.id)} abiertos={abiertos} onAbrir={abrir} />
        )}
      </Pantalla>
    )
  } else {
    dentro = (
      <div className="grid grid-cols-4 gap-x-3 gap-y-5">
        {mias.map((a) => <Icono key={a.id} a={a} cerrada={!!a.lock && !fichas.has(caso.locks.find((l) => l.id === a.lock)!.gives[0])}
          nuevas={piezasDe(a.id).filter((e) => !abiertos.has(e.id)).length} onClick={() => setApp(a.id)} />)}
      </div>
    )
  }

  return (
    <div className="grid gap-3">
      {vista === 'aparato' ? (
        <Aparato
          nombre={nombreEscena} telefono={esTelefono} portatil={esPortatil}
          hora={new Date(r.now()).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}
          vistas={vistas} total={total}
        >
          {dentro}
        </Aparato>
      ) : (
        <Corcho g={g} caso={caso} lado={lado} />
      )}

      {!!cruces.length && (
        <div className="grid gap-2">
          <p className="text-sm font-medium text-soft">Lo que encaja</p>
          {cruces.map((l) => (
            <Card key={l.id} className="grid gap-1 border-accent/40 bg-accent/10 p-4">
              <p className="font-semibold">{l.title}</p>
              <p className="text-sm text-soft">{l.text}</p>
            </Card>
          ))}
        </div>
      )}

      {!!st.pidiendo && st.pidiendo.de !== lado && (
        <Card className="grid gap-2 border-accent/40 bg-accent/10 p-4 text-sm">
          <p className="font-semibold">{g.youName} necesita un código</p>
          <p className="text-soft">{caso.locks.find((l) => l.id === st.pidiendo!.lock)?.hint}</p>
          <p className="text-soft">Búscalo y díctaselo.</p>
        </Card>
      )}

      {vista === 'tablero' && (
        <button
          onClick={() => void g.set((x) => ({ ...x, fase: 'veredicto' }))}
          className="rounded-full border border-line py-2.5 text-sm text-soft"
        >
          Resolver el caso
        </button>
      )}

      <BarraEscena
        vista={vista} setVista={setVista} nombre={nombreEscena}
        telefono={esTelefono} portatil={esPortatil} fijadas={fijadas}
      />
    </div>
  )
}

/** La barra de abajo: tu aparato o la pared. Dos vistas de la misma habitación. */
function BarraEscena({ vista, setVista, nombre, telefono, portatil, fijadas }: {
  vista: 'aparato' | 'tablero'; setVista: (v: 'aparato' | 'tablero') => void
  nombre: string; telefono: boolean; portatil: boolean; fijadas: number
}) {
  const Icono1 = telefono ? Smartphone : portatil ? Laptop : DoorOpen
  const corto = telefono ? 'Mi teléfono' : portatil ? 'Mi portátil' : nombre
  return (
    <div className="sticky bottom-2 z-10 mx-auto flex w-full max-w-sm gap-1 rounded-full border border-line bg-card/85 p-1 backdrop-blur">
      {([['aparato', corto, Icono1], ['tablero', 'Tablero', Pin]] as const).map(([v, texto, I]) => (
        <button
          key={v}
          onClick={() => setVista(v)}
          className={cx('flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-sm transition-colors',
            vista === v ? 'bg-accent/20 text-accent' : 'text-soft')}
        >
          <I size={15} />
          <span className="truncate">{texto}</span>
          {v === 'tablero' && fijadas > 0 && (
            <span className="rounded-full bg-accent/25 px-1.5 text-[11px]">{fijadas}</span>
          )}
        </button>
      ))}
    </div>
  )
}

/** El marco del aparato. Un teléfono, un portátil o, en los casos de sitio, la habitación. */
function Aparato({ nombre, telefono, portatil, hora, vistas, total, children }: {
  nombre: string; telefono: boolean; portatil: boolean; hora: string
  vistas: number; total: number; children: React.ReactNode
}) {
  if (portatil) {
    return (
      <div className="overflow-hidden rounded-xl border border-[#3b3a63] bg-[#0f0e24] shadow-[0_14px_40px_rgba(0,0,0,.5)]">
        <div className="flex items-center gap-2 border-b border-[#2a2950] bg-[#191836] px-3 py-2">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
          <span className="ml-2 truncate text-xs text-soft">{nombre}</span>
          <span className="ml-auto text-[11px] text-soft">{vistas}/{total}</span>
        </div>
        <div className="min-h-[360px] p-4">{children}</div>
      </div>
    )
  }
  if (telefono) {
    return (
      <div className="mx-auto w-full overflow-hidden rounded-[2.2rem] border-[7px] border-[#17162c] bg-gradient-to-b from-[#1b1a3c] to-[#0f0e24] shadow-[0_14px_40px_rgba(0,0,0,.55)]">
        <div className="flex items-center justify-between px-5 pb-1 pt-2 text-[11px] text-ink/70">
          <span className="font-medium">{hora}</span>
          <span className="flex items-center gap-1">
            <span className="flex items-end gap-[1.5px]">
              {[3, 5, 7, 9].map((h) => <span key={h} className="w-[2.5px] rounded-sm bg-ink/70" style={{ height: h }} />)}
            </span>
            <span className="ml-1 flex h-[10px] w-[18px] items-center rounded-[3px] border border-ink/50 p-[1.5px]">
              <span className="h-full w-[68%] rounded-[1px] bg-ink/70" />
            </span>
          </span>
        </div>
        <div className="min-h-[380px] px-4 pb-6 pt-3">{children}</div>
      </div>
    )
  }
  return (
    <div className="overflow-hidden rounded-[1.6rem] border border-line bg-gradient-to-b from-[#1b1a3c] to-[#0f0e24] p-4 pb-6 shadow-[0_12px_34px_rgba(0,0,0,.45)]">
      <div className="mb-3 flex items-center justify-between">
        <p className="font-display text-lg font-semibold text-soft">{nombre}</p>
        <span className="text-xs text-soft">{vistas} de {total}</span>
      </div>
      {children}
    </div>
  )
}

function Icono({ a, cerrada, nuevas, onClick }: { a: CaseApp; cerrada: boolean; nuevas: number; onClick: () => void }) {
  const I = ICONO[a.icon]
  return (
    <button onClick={onClick} className="grid justify-items-center gap-1.5 active:scale-95">
      <span className={cx('relative grid size-[3.6rem] place-items-center rounded-[1.1rem] bg-gradient-to-br shadow-lg', TONO[a.icon])}>
        <I size={26} className="text-black/70" strokeWidth={2.2} />
        {cerrada && <span className="absolute inset-0 grid place-items-center rounded-[1.1rem] bg-black/55"><Lock size={18} /></span>}
        {!cerrada && nuevas > 0 && (
          <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-bad px-1 text-[11px] font-bold text-white">{nuevas}</span>
        )}
      </span>
      <span className="text-[11px] leading-tight text-ink/85">{a.name}</span>
    </button>
  )
}

function Pantalla({ titulo, sub, cara, atras, children }: { titulo: string; sub?: string; cara?: string; atras: () => void; children: React.ReactNode }) {
  return (
    <div className="grid gap-3">
      <div className="flex items-center gap-2">
        <button onClick={atras} className="grid size-10 place-items-center rounded-full active:scale-90"><ArrowLeft size={20} /></button>
        {cara && <img src={`caso/${cara}.webp`} alt="" className="size-9 rounded-full object-cover" />}
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-semibold">{titulo}</p>
          {sub && <p className="text-xs text-soft">{sub}</p>}
        </div>
      </div>
      {children}
    </div>
  )
}

function Lista({ piezas, abiertos, onAbrir }: { piezas: Entry[]; abiertos: Set<string>; onAbrir: (e: Entry) => void }) {
  if (!piezas.length) return <p className="py-10 text-center text-sm text-soft">Aquí todavía no hay nada que mirar.</p>
  return (
    <div className="grid gap-1.5">
      {piezas.map((e) => (
        <button key={e.id} onClick={() => onAbrir(e)}
          className="flex min-h-14 items-center gap-3 rounded-2xl border border-line bg-card px-3 py-2 text-left active:scale-[.99]">
          {e.cara
            ? <img src={`caso/${e.cara}.webp`} alt="" loading="lazy" className="size-10 shrink-0 rounded-full object-cover" />
            : <span className="size-10 shrink-0 rounded-full bg-raise" />}
          <span className="flex-1">
            <span className="block truncate font-medium">{e.title}</span>
            {e.when && <span className="block text-xs text-soft">{e.when}</span>}
          </span>
          {!abiertos.has(e.id) && <span className="size-2 rounded-full bg-accent" />}
          <ChevronRight size={18} className="text-soft" />
        </button>
      ))}
    </div>
  )
}

/** Cada tipo de pieza se pinta como lo que es, no como una ficha de texto. */
function Contenido({ g, e, dar }: { g: Game; e: Entry; dar: (f: string[]) => void }) {
  const r = useRoom()
  const [foto, setFoto] = useState<number | null>(null)
  const como = e.como ?? (e.chat ? 'chat' : e.pic ? 'foto' : 'texto')

  if (como === 'chat') return (
    <div className="grid gap-2">
      {e.chat!.map((b, i) => (
        <div key={i} className={cx('max-w-[82%] rounded-2xl px-3.5 py-2', b.de === 'el'
          ? 'ml-auto rounded-br-md bg-accent/80 text-on' : 'mr-auto rounded-bl-md bg-card')}>
          <p className="text-[15px] leading-snug">{b.t}</p>
          {b.h && <p className={cx('mt-0.5 text-[10px]', b.de === 'el' ? 'text-on/60' : 'text-soft')}>{b.h}</p>}
        </div>
      ))}
    </div>
  )

  if (como === 'rejilla') {
    if (foto !== null) {
      const f = e.fotos![foto]
      return (
        <div className="grid gap-2">
          <button onClick={() => setFoto(null)} className="text-left text-sm text-soft">← volver a la rejilla</button>
          <img src={`caso/${f.src}.webp`} alt="" className="w-full rounded-2xl" />
          {f.pie && <p className="text-center text-sm text-soft">{f.pie}</p>}
        </div>
      )
    }
    return (
      <div className="grid gap-2">
        {e.text && <p className="text-sm text-soft">{e.text}</p>}
        <div className="grid grid-cols-3 gap-1">
          {e.fotos!.map((f, i) => (
            <button key={i} onClick={() => { setFoto(i); if (f.da) dar([f.da]); feel.tap() }} className="active:scale-95">
              <img src={`caso/${f.src}.webp`} alt="" loading="lazy" className="aspect-square w-full rounded-lg object-cover" />
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (como === 'foto') return (
    <div className="grid gap-3">
      <img src={`caso/${e.pic}.webp`} alt="" className="w-full rounded-2xl" />
      {e.text && <p className="text-sm text-soft">{e.text}</p>}
    </div>
  )

  if (como === 'correo') return (
    <Card className="grid gap-3">
      <div className="grid gap-0.5 border-b border-line pb-3">
        <p className="font-semibold">{e.asunto}</p>
        <p className="text-sm text-soft">{e.de}{e.when ? ` · ${e.when}` : ''}</p>
      </div>
      <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{e.text}</p>
    </Card>
  )

  if (como === 'movimientos') return (
    <Card className="grid gap-0 p-0">
      {e.apuntes!.map((a, i) => (
        <div key={i} className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-0">
          <span className="w-7 text-center text-xs text-soft">{a.fecha}</span>
          <span className="flex-1 text-sm">{a.concepto}</span>
          <span className={cx('text-sm font-semibold tabular-nums', a.importe.startsWith('+') ? 'text-good' : a.importe ? 'text-bad' : 'text-soft')}>
            {a.importe || 'pendiente'}
          </span>
        </div>
      ))}
    </Card>
  )

  if (como === 'apunte') return (
    <Card className="whitespace-pre-wrap bg-[#ffe08a]/10 font-mono text-[15px] leading-relaxed">{e.text}</Card>
  )

  if (como === 'audio') return <Buzon g={g} e={e} dar={dar} ahora={r.now} />

  return <Card className="whitespace-pre-wrap text-[15px] leading-relaxed">{e.text}</Card>
}

/** El buzón suena en un aparato y la transcripción sale en el otro, línea a línea. */
function Buzon({ g, e, dar, ahora }: { g: Game; e: Entry; dar: (f: string[]) => void; ahora: () => number }) {
  const son = (g.st.sonando ?? null) as { id: string; t0: number } | null
  const activo = son?.id === e.id
  useTick(250, activo)
  const t = activo ? (ahora() - son!.t0) / 1000 : 0
  const dur = e.segundos ?? 20
  const lineas = e.transcripcion ?? []
  const cuantas = Math.min(lineas.length, Math.floor((t / dur) * lineas.length) + (t > 0 ? 1 : 0))
  const mio = e.side === (g.me === g.s.created_by ? 1 : 2)

  useEffect(() => {
    if (activo && t >= dur) { void g.set((x) => ({ ...x, sonando: null })); if (e.gives) dar(e.gives) }
  }) // eslint-disable-line

  return (
    <div className="grid gap-3">
      {mio ? (
        <>
          <p className="text-sm text-soft">{e.text}</p>
          <Card className="grid gap-3">
            <div className="flex items-center gap-3">
              <button onClick={() => { feel.tap(); void g.set((x) => ({ ...x, sonando: { id: e.id, t0: ahora() } })) }}
                disabled={activo}
                className="grid size-12 place-items-center rounded-full bg-accent text-on disabled:opacity-40"><Play size={20} /></button>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-accent transition-[width] duration-200"
                  style={{ width: `${Math.min(100, (t / dur) * 100)}%` }} />
              </div>
              <span className="w-10 text-right text-xs tabular-nums text-soft">0:{String(Math.max(0, Math.ceil(dur - t))).padStart(2, '0')}</span>
            </div>
            <p className="text-xs text-soft">Se oye fatal. Que {g.youName} te vaya diciendo lo que pone.</p>
          </Card>
        </>
      ) : (
        <Card className="grid gap-2">
          <p className="text-xs text-soft">Transcripción automática · va saliendo según suena</p>
          {!activo && !cuantas && <p className="text-sm text-soft">Esperando a que le dé al play.</p>}
          {lineas.slice(0, cuantas).map((l, i) => <p key={i} className="text-[15px] leading-snug">{l}</p>)}
        </Card>
      )}
    </div>
  )
}

/** Candado. Si `tecleaEl` es el otro lado, la pista se lee aquí y el código se teclea allí. */
function Candado({ g, caso, lockId, lado, fichas, teclado, setTeclado, fallo, setFallo, dar }: {
  g: Game; caso: PhoneCase; lockId: string; lado: Side; fichas: Set<string>
  teclado: string; setTeclado: (s: string) => void; fallo: string; setFallo: (s: string) => void; dar: (f: string[]) => void
}) {
  const l = caso.locks.find((x) => x.id === lockId)!
  const probar = () => {
    if (l.answer.some((a) => normalize(a) === normalize(teclado))) {
      feel.win(); dar(l.gives); setTeclado(''); setFallo('')
      void g.set((x) => ({ ...x, pidiendo: null }))
    } else { feel.fail(); setFallo('No es ese.'); setTeclado('') }
  }
  void fichas
  return (
    <Card className="grid gap-4">
      <p className="flex items-center gap-2 font-semibold"><Lock size={18} className="text-accent" /> {l.prompt}</p>
      <p className="text-sm text-soft">{l.hint}</p>
      <input value={teclado} onChange={(e) => setTeclado(e.target.value)} inputMode="text" maxLength={24}
        placeholder="Escríbelo aquí"
        className="min-h-13 w-full rounded-2xl border border-line bg-card px-4 text-center font-display text-xl tracking-widest outline-none focus:border-accent" />
      {fallo && <p className="text-center text-sm text-bad">{fallo}</p>}
      <Btn wide onClick={probar} disabled={teclado.trim().length < 2}>Probar</Btn>
      <button onClick={() => void g.set((x) => ({ ...x, pidiendo: { lock: lockId, de: lado } }))}
        className="text-sm text-soft underline">Pedirle ayuda a {g.youName}</button>
    </Card>
  )
}

function Veredicto({ g, caso }: { g: Game; caso: PhoneCase }) {
  const mias = (g.st.respuestas?.[g.me] ?? []) as number[]
  const [sel, setSel] = useState<number[]>(mias.length ? mias : Array(caso.verdicts.length).fill(-1))
  const suyas = g.st.respuestas?.[g.you] as number[] | undefined
  const listo = mias.length > 0

  if (listo && suyas) {
    const aciertos = caso.verdicts.filter((v, i) => mias[i] === v.right).length
    const suyos = caso.verdicts.filter((v, i) => suyas[i] === v.right).length
    if (g.s.status === 'active') {
      // Fijar pruebas no da ni quita puntos: lo que cuenta es la deducción.
      const pleno = aciertos === caso.verdicts.length && suyos === caso.verdicts.length
      g.award('caso', g.me, pleno ? 100 : 25)
      g.award('caso', g.you, pleno ? 100 : 25)
      void g.finish(pleno
        ? 'Caso resuelto, sin fallar una'
        : `${aciertos + suyos} de ${caso.verdicts.length * 2} aciertos`)
    }
    return <Done g={g}><Final g={g} caso={caso} /></Done>
  }
  if (listo) return <p className="py-12 text-center text-soft">Esperando a que {g.youName} acuse.</p>

  return (
    <div className="grid gap-4">
      <p className="text-sm text-soft">Responde por tu cuenta. Después se comparan.</p>
      {caso.verdicts.map((v, i) => (
        <Card key={v.id} className="grid gap-2">
          <p className="font-medium">{v.q}</p>
          {v.options.map((o, k) => (
            <button key={k} onClick={() => setSel((s) => s.map((x, j) => (j === i ? k : x)))}
              className={cx('min-h-12 rounded-xl border px-3 text-left text-sm',
                sel[i] === k ? 'border-accent bg-accent/20' : 'border-line bg-card')}>{o}</button>
          ))}
        </Card>
      ))}
      <Btn wide disabled={sel.some((x) => x < 0)}
        onClick={() => void g.set((x) => ({ ...x, respuestas: { ...(x.respuestas ?? {}), [g.me]: sel } }))}>
        Acusar
      </Btn>
    </div>
  )
}

function Final({ g, caso }: { g: Game; caso: PhoneCase }) {
  const mias = (g.st.respuestas?.[g.me] ?? []) as number[]
  const suyas = (g.st.respuestas?.[g.you] ?? []) as number[]
  const callejones = caso.entries.filter((e) => e.red)
  return (
    <div className="grid gap-4">
      {caso.verdicts.map((v, i) => (
        <Card key={v.id} className="grid gap-2">
          <p className="font-medium">{v.q}</p>
          <p className="text-sm"><b>{v.options[v.right]}</b></p>
          <p className="text-sm text-soft">{v.why}</p>
          <p className="flex gap-4 text-xs text-soft">
            <span className="flex items-center gap-1"><Orb slot={g.me} name="Tú" size={18} />{mias[i] === v.right ? 'acertaste' : 'fallaste'}</span>
            <span className="flex items-center gap-1"><Orb slot={g.you} name={g.youName} size={18} />{suyas[i] === v.right ? 'acertó' : 'falló'}</span>
          </p>
        </Card>
      ))}
      <p className="text-sm font-medium text-soft">Lo que parecía y no era</p>
      {callejones.map((e) => (
        <Card key={e.id} className="grid gap-1">
          <p className="text-sm font-semibold">{e.title}</p>
          <p className="text-sm text-soft">{e.red}</p>
        </Card>
      ))}
      <Card className="bg-accent/10 text-[15px] leading-relaxed">{caso.closing}</Card>
    </div>
  )
}
