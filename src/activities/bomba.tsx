import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Anchor, Bell, Cloud, Crown, Eye, Feather, Flame, Ghost, Key, Leaf, Moon, Star, Zap,
  CircleDot, Spline, Triangle, Search,
} from 'lucide-react'
import { Btn, Card, cx, useTick } from '../ui/kit'
import { Done } from './shared'
import { useRoom } from '../lib/room'
import type { Game } from '../lib/room'
import { feel } from '../lib/feel'
import { mmss } from '../lib/util'
import {
  CLAVES, COLOR_HEX, COLUMNAS, FRECUENCIAS, MORSE, NIVELES, NOMBRE, PASOS_MEMORIA,
  REGLAS_BOTON, REGLAS_CABLES, REGLAS_INTERRUPTORES, TABLA_CRUZADA,
  hacerBomba, respuesta, rng,
  type Bomba as Artefacto, type Glifo, type Modulo, type Tipo,
} from '../content/bomba'

const ICONO: Record<Glifo, typeof Star> = {
  ancla: Anchor, campana: Bell, rayo: Zap, nube: Cloud, corona: Crown, pluma: Feather,
  llama: Flame, fantasma: Ghost, llave: Key, hoja: Leaf, luna: Moon, estrella: Star,
  ojo: Eye, espiral: Spline, clavo: Triangle, diente: CircleDot,
}
const G = ({ g, size = 26 }: { g: Glifo; size?: number }) => { const I = ICONO[g]; return <I size={size} /> }

interface Estado {
  inicio?: number
  resueltos?: number[]
  fallos?: number
  /** Etapa alcanzada en los módulos por etapas, por índice de módulo. */
  etapa?: Record<number, number>
  /** Veces que el módulo cruzado ha vuelto a pedir una letra. */
  intentos?: number
  /** Cuándo se abrió la ventana del cruzado. */
  desde?: number
  nivel?: number
}

export function Bomba({ g }: { g: Game }) {
  const r = useRoom()
  const st: Estado = g.st ?? {}
  const nivel: number = st.nivel ?? (Number(g.cfg.nivel) || 1)
  const cfg = NIVELES[nivel - 1]
  const semilla = Number(g.cfg.seed) || 1

  // Cada nivel es una bomba distinta aunque la partida sea la misma.
  const b: Artefacto = useMemo(() => hacerBomba((semilla + nivel * 7919) >>> 0, nivel), [semilla, nivel])

  const resueltos = st.resueltos ?? []
  const fallos = st.fallos ?? 0
  const inicio = st.inicio ?? 0
  const queda = inicio ? inicio + cfg.segundos * 1000 - r.now() : cfg.segundos * 1000
  const hecho = resueltos.length >= b.modulos.length
  const reventada = fallos >= cfg.fallos || (inicio > 0 && queda <= 0)
  const fin = hecho || reventada

  // Quién tiene el artefacto. Con relevo, cambia cada N módulos resueltos.
  const base = (g.cfg.tecnico ?? g.s.created_by) as number
  const vueltas = cfg.relevo ? Math.floor(resueltos.length / cfg.relevo) : 0
  const tecnico = vueltas % 2 === 0 ? g.me === base : g.me !== base

  const [abierto, setAbierto] = useState(0)
  const [buscar, setBuscar] = useState('')
  const relevoPrevio = useRef(vueltas)

  useEffect(() => {
    if (!inicio && g.s.status === 'active') {
      void g.set((x) => (x.inicio ? x : { ...x, inicio: r.now(), nivel, desde: r.now() }))
    }
  }, [inicio]) // eslint-disable-line

  useTick(250, !fin && inicio > 0)

  useEffect(() => {
    if (relevoPrevio.current !== vueltas) { relevoPrevio.current = vueltas; feel.tap(); setAbierto(0) }
  }, [vueltas])

  // Los puntos del nivel se dan en cuanto se desactiva, aunque la campaña siga.
  useEffect(() => {
    if (!hecho || g.s.status !== 'active') return
    const limpio = fallos === 0
    const p = cfg.puntos + (limpio ? cfg.bonus : 0)
    g.award(`nivel${nivel}`, g.me, p)
    g.award(`nivel${nivel}`, g.you, p)
    if (nivel >= NIVELES.length) void g.finish(`Campaña entera${limpio ? ', y el último sin fallos' : ''}`)
  }, [hecho]) // eslint-disable-line

  useEffect(() => {
    if (!reventada || g.s.status !== 'active') return
    const parcial = Math.min(25, resueltos.length * 5)
    if (parcial > 0) { g.award(`resto${nivel}`, g.me, parcial); g.award(`resto${nivel}`, g.you, parcial) }
    void g.finish(fallos >= cfg.fallos ? `Reventó en ${cfg.nombre}: demasiados fallos` : `Reventó en ${cfg.nombre}: se acabó el tiempo`)
  }, [reventada]) // eslint-disable-line

  const siguienteNivel = () => {
    feel.win()
    void g.set(() => ({ nivel: nivel + 1, inicio: r.now(), resueltos: [], fallos: 0, etapa: {}, intentos: 0, desde: r.now() }))
    setAbierto(0)
  }

  const fallar = () => { feel.fail(); void g.set((x) => ({ ...x, fallos: (x.fallos ?? 0) + 1 })) }
  const acertar = (i: number) => {
    feel.ok()
    void g.set((x) => ({ ...x, resueltos: [...new Set([...(x.resueltos ?? []), i])], etapa: { ...(x.etapa ?? {}) } }))
  }

  // Nivel superado y queda campaña: no se acaba la partida, se encadena.
  if (hecho && nivel < NIVELES.length && g.s.status === 'active') {
    const limpio = fallos === 0
    const sig = NIVELES[nivel]
    return (
      <div className="grid gap-3">
        <Card className="a-pop grid justify-items-center gap-2 border-good/50 py-7 text-center">
          <p className="font-display text-3xl font-semibold">Nivel {cfg.n} superado</p>
          <p className="text-soft">
            {cfg.nombre}, con {mmss(Math.max(0, queda))} de sobra{limpio ? ' y sin un solo fallo' : `, con ${fallos} ${fallos === 1 ? 'fallo' : 'fallos'}`}.
          </p>
          <p className="pt-1 text-sm">
            +{cfg.puntos + (limpio ? cfg.bonus : 0)} puntos para cada uno
          </p>
        </Card>
        <Card className="grid gap-2 text-center">
          <p className="font-display text-xl">Nivel {sig.n} · {sig.nombre}</p>
          <p className="text-sm text-soft">
            {Math.round(sig.segundos / 60 * 10) / 10} minutos · {sig.modulos} módulos · {sig.fallos} {sig.fallos === 1 ? 'fallo' : 'fallos'}
            {sig.relevo ? ` · cambio de papeles cada ${sig.relevo}` : ''}
          </p>
          <Btn wide onClick={siguienteNivel}>Siguiente nivel</Btn>
          <button onClick={() => void g.finish(`Llegaron hasta ${cfg.nombre}`)} className="pt-1 text-sm text-soft underline">
            Dejarlo aquí
          </button>
        </Card>
      </div>
    )
  }

  if (g.s.status === 'done' || fin) {
    return (
      <Done g={g}>
        <Card className={cx('a-pop grid justify-items-center gap-2 text-center', hecho ? 'border-good/50' : 'border-bad/50')}>
          <p className="font-display text-3xl font-semibold">{hecho ? '¡Desactivada!' : fallos >= cfg.fallos ? 'Demasiados fallos' : 'Se acabó el tiempo'}</p>
          <p className="text-soft">
            {hecho ? `Nivel ${cfg.n} · ${cfg.nombre}. Quedaban ${mmss(Math.max(0, queda))}.` : 'Pum.'}
          </p>
          <p className="text-sm text-soft">{resueltos.length} de {b.modulos.length} módulos</p>
          {hecho && nivel < 5 && (
            <p className="pt-1 text-sm text-accent">Siguiente: nivel {nivel + 1}, {NIVELES[nivel].nombre}</p>
          )}
        </Card>
      </Done>
    )
  }

  return (
    <div className="grid gap-3">
      <Cabecera cfg={cfg} queda={queda} fallos={fallos} resueltos={resueltos.length} total={b.modulos.length} tecnico={tecnico} />
      {cfg.relevo > 0 && (
        <p className="text-center text-xs text-soft">
          Los papeles cambian cada {cfg.relevo} módulos. Llevas {resueltos.length % cfg.relevo} de {cfg.relevo}.
        </p>
      )}

      {tecnico ? (
        <Artefacto
          b={b} abierto={abierto} setAbierto={setAbierto} resueltos={resueltos}
          st={st} g={g} fallar={fallar} acertar={acertar} queda={queda}
        />
      ) : (
        <Manual b={b} buscar={buscar} setBuscar={setBuscar} />
      )}
    </div>
  )
}

// ————————————————————————— cabecera —————————————————————————
function Cabecera({ cfg, queda, fallos, resueltos, total, tecnico }: {
  cfg: typeof NIVELES[number]; queda: number; fallos: number; resueltos: number; total: number; tecnico: boolean
}) {
  const apura = queda < 30000
  return (
    <Card className="flex items-center justify-between gap-3 py-2.5">
      <div>
        <p className="text-[11px] uppercase tracking-wide text-soft">Nivel {cfg.n} · {cfg.nombre}</p>
        <p className={cx('font-display text-2xl font-semibold tabular-nums', apura && 'text-bad')}>{mmss(Math.max(0, queda))}</p>
      </div>
      <div className="text-center">
        <p className="text-[11px] uppercase tracking-wide text-soft">{tecnico ? 'Artefacto' : 'Manual'}</p>
        <p className="text-sm">{resueltos} de {total}</p>
      </div>
      <div className="flex gap-1.5" aria-label={`${fallos} de ${cfg.fallos} fallos`}>
        {Array.from({ length: cfg.fallos }, (_, i) => (
          <span key={i} className={cx('size-3 rounded-full border', i < fallos ? 'border-transparent bg-bad' : 'border-line')} />
        ))}
      </div>
    </Card>
  )
}

// ————————————————————————— el artefacto —————————————————————————
function Artefacto({ b, abierto, setAbierto, resueltos, st, g, fallar, acertar, queda }: {
  b: Artefacto; abierto: number; setAbierto: (n: number) => void; resueltos: number[]
  st: Estado; g: Game; fallar: () => void; acertar: (i: number) => void; queda: number
}) {
  const m = b.modulos[abierto]
  return (
    <div className="grid gap-3">
      <Card className="grid gap-1.5 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-mono text-sm tracking-widest">{b.carcasa.serie}</span>
          <span className="text-soft">pilas: <b className="text-ink">{b.carcasa.pilas}</b></span>
          <span className="text-soft">puertos: <b className="text-ink">{b.carcasa.puertos.length ? b.carcasa.puertos.join(', ') : 'ninguno'}</b></span>
        </div>
      </Card>

      <div className="flex flex-wrap gap-1.5">
        {b.modulos.map((x, i) => (
          <button
            key={i}
            onClick={() => setAbierto(i)}
            className={cx('rounded-full border px-3 py-1.5 text-xs',
              resueltos.includes(i) ? 'border-good/60 bg-good/15 text-good'
                : i === abierto ? 'border-accent bg-accent/15' : 'border-line')}
          >
            {resueltos.includes(i) ? '✓ ' : ''}{NOMBRE[x.kind]}
          </button>
        ))}
      </div>

      {resueltos.includes(abierto) ? (
        <Card className="grid justify-items-center gap-1 py-8 text-center">
          <p className="font-display text-xl text-good">Módulo desarmado</p>
          <p className="text-sm text-soft">Pasa al siguiente.</p>
        </Card>
      ) : (
        <Pieza m={m} i={abierto} b={b} st={st} g={g} fallar={fallar} acertar={acertar} queda={queda} />
      )}
    </div>
  )
}

function Pieza(p: {
  m: Modulo; i: number; b: Artefacto; st: Estado; g: Game
  fallar: () => void; acertar: (i: number) => void; queda: number
}) {
  switch (p.m.kind) {
    case 'cables': return <Cables {...p} m={p.m} />
    case 'glifos': return <Glifos {...p} m={p.m} />
    case 'boton': return <Boton {...p} m={p.m} />
    case 'memoria': return <Memoria {...p} m={p.m} />
    case 'morse': return <Morse {...p} m={p.m} />
    case 'claves': return <Ruedas {...p} m={p.m} />
    case 'interruptores': return <Interruptores {...p} m={p.m} />
    case 'cruzado': return <Cruzado {...p} m={p.m} />
  }
}

type Props<T> = { m: T; i: number; b: Artefacto; st: Estado; g: Game; fallar: () => void; acertar: (i: number) => void; queda: number }

function Cables({ m, i, b, fallar, acertar }: Props<Extract<Modulo, { kind: 'cables' }>>) {
  const [cortados, setCortados] = useState<number[]>([])
  const bien = respuesta(m, b.carcasa) as { kind: 'cables'; corta: number }
  return (
    <Card className="grid gap-3 py-5">
      <p className="text-center text-sm text-soft">Corta uno. Solo uno.</p>
      <div className="grid gap-2.5 px-2">
        {m.cables.map((c, k) => (
          <button
            key={k}
            disabled={cortados.includes(k)}
            onClick={() => {
              setCortados((x) => [...x, k])
              if (k === bien.corta) acertar(i); else fallar()
            }}
            className="flex items-center gap-3"
          >
            <span className="w-5 text-right text-xs text-soft">{k + 1}</span>
            <span className={cx('h-3 flex-1 rounded-full transition-all', cortados.includes(k) && 'opacity-25')}
              style={{ background: COLOR_HEX[c], boxShadow: cortados.includes(k) ? 'none' : '0 1px 4px rgba(0,0,0,.4)' }} />
            <span className="w-16 text-xs capitalize text-soft">{c}</span>
          </button>
        ))}
      </div>
    </Card>
  )
}

function Glifos({ m, i, b, fallar, acertar }: Props<Extract<Modulo, { kind: 'glifos' }>>) {
  const [puesto, setPuesto] = useState<Glifo[]>([])
  const bien = respuesta(m, b.carcasa) as { kind: 'glifos'; orden: Glifo[] }
  return (
    <Card className="grid gap-4 py-5">
      <p className="text-center text-sm text-soft">Pulsa los cuatro en el orden correcto.</p>
      <div className="grid grid-cols-2 gap-3 px-6">
        {m.muestra.map((x) => {
          const n = puesto.indexOf(x)
          return (
            <button
              key={x}
              disabled={n >= 0}
              onClick={() => {
                const siguiente = [...puesto, x]
                if (bien.orden[puesto.length] !== x) { setPuesto([]); fallar(); return }
                setPuesto(siguiente)
                if (siguiente.length === 4) acertar(i)
              }}
              className={cx('relative grid aspect-square place-items-center rounded-2xl border bg-card',
                n >= 0 ? 'border-good/60 opacity-50' : 'border-line')}
            >
              <G g={x} size={34} />
              {n >= 0 && <span className="absolute right-2 top-1.5 text-xs text-good">{n + 1}</span>}
            </button>
          )
        })}
      </div>
      <p className="text-center text-xs text-soft">Dile al del manual cuáles ves. Él sabe el orden.</p>
    </Card>
  )
}

function Boton({ m, i, b, fallar, acertar, queda }: Props<Extract<Modulo, { kind: 'boton' }>>) {
  const [pulsando, setPulsando] = useState(false)
  const bien = respuesta(m, b.carcasa) as { kind: 'boton'; soltarEn: number }
  // El último dígito del reloj, tal y como lo ve quien pulsa.
  const digito = Math.max(0, Math.floor(queda / 1000)) % 10

  const soltar = () => {
    if (!pulsando) return
    setPulsando(false)
    if (bien.soltarEn === 0) { fallar(); return }   // había que tocarlo, no mantenerlo
    if (digito === bien.soltarEn) acertar(i); else fallar()
  }
  return (
    <Card className="grid justify-items-center gap-4 py-7">
      <button
        onPointerDown={() => setPulsando(true)}
        onPointerUp={soltar}
        onPointerCancel={() => setPulsando(false)}
        onClick={() => { if (!pulsando) return }}
        className={cx('grid size-40 place-items-center rounded-full border-4 text-lg font-bold tracking-wide transition-transform',
          pulsando ? 'scale-95' : '')}
        style={{ background: COLOR_HEX[m.color], borderColor: 'rgba(255,255,255,.25)', color: m.color === 'blanco' || m.color === 'amarillo' ? '#15151c' : '#fff' }}
      >
        {m.palabra}
      </button>
      <div className="grid justify-items-center gap-1">
        <button
          onClick={() => { if (bien.soltarEn === 0) acertar(i); else fallar() }}
          className="rounded-full border border-line px-4 py-1.5 text-sm"
        >
          Tocar y soltar
        </button>
        <p className="pt-1 text-center text-xs text-soft">
          O mantenlo pulsado y suéltalo en el segundo justo.
        </p>
        {pulsando && <p className="font-mono text-2xl tabular-nums text-accent">…{digito}</p>}
      </div>
    </Card>
  )
}

function Memoria({ m, i, b, st, g, fallar, acertar }: Props<Extract<Modulo, { kind: 'memoria' }>>) {
  const etapa = st.etapa?.[i] ?? 0
  const bien = respuesta(m, b.carcasa) as { kind: 'memoria'; pulsa: number[] }
  const e = m.etapas[Math.min(etapa, 3)]
  return (
    <Card className="grid gap-4 py-5">
      <p className="text-center text-sm text-soft">Etapa {etapa + 1} de 4</p>
      <div className="mx-auto grid h-20 w-28 place-items-center rounded-xl border border-line bg-black/40">
        <span className="font-display text-5xl font-semibold">{e.pantalla}</span>
      </div>
      <div className="grid grid-cols-4 gap-2 px-3">
        {e.botones.map((etiqueta, pos) => (
          <button
            key={pos}
            onClick={() => {
              if (pos + 1 === bien.pulsa[etapa]) {
                if (etapa === 3) { acertar(i); return }
                feel.tap()
                void g.set((x) => ({ ...x, etapa: { ...(x.etapa ?? {}), [i]: etapa + 1 } }))
              } else {
                fallar()
                void g.set((x) => ({ ...x, etapa: { ...(x.etapa ?? {}), [i]: 0 } }))
              }
            }}
            className="grid aspect-square place-items-center rounded-xl border border-line bg-card font-display text-2xl"
          >
            {etiqueta}
          </button>
        ))}
      </div>
      <p className="text-center text-xs text-soft">Un fallo y vuelve a la etapa 1.</p>
    </Card>
  )
}

function Morse({ m, i, b, fallar, acertar }: Props<Extract<Modulo, { kind: 'morse' }>>) {
  const bien = respuesta(m, b.carcasa) as { kind: 'morse'; cifras: string }
  const [marcado, setMarcado] = useState('')
  const [encendida, setEncendida] = useState(false)

  // La palabra parpadea en bucle: punto corto, raya larga, hueco entre letras.
  useEffect(() => {
    const trozos: { on: boolean; ms: number }[] = []
    for (const letra of m.palabra) {
      for (const s of MORSE[letra] ?? '') { trozos.push({ on: true, ms: s === '.' ? 220 : 620 }); trozos.push({ on: false, ms: 220 }) }
      trozos.push({ on: false, ms: 560 })
    }
    trozos.push({ on: false, ms: 1600 })
    let k = 0, vivo = true
    let t: ReturnType<typeof setTimeout>
    const paso = () => {
      if (!vivo) return
      const trozo = trozos[k % trozos.length]
      setEncendida(trozo.on)
      k++
      t = setTimeout(paso, trozo.ms)
    }
    paso()
    return () => { vivo = false; clearTimeout(t) }
  }, [m.palabra])

  return (
    <Card className="grid gap-4 py-5">
      <div className="mx-auto grid size-20 place-items-center rounded-full border border-line transition-colors"
        style={{ background: encendida ? '#ffd24d' : 'rgba(255,255,255,.05)', boxShadow: encendida ? '0 0 26px rgba(255,210,77,.7)' : 'none' }} />
      <p className="text-center text-sm text-soft">Léele los puntos y las rayas. Él te dará tres cifras.</p>
      <div className="mx-auto flex items-center gap-2">
        <span className="font-mono text-3xl tabular-nums tracking-[0.3em]">{marcado.padEnd(3, '·')}</span>
      </div>
      <div className="grid grid-cols-5 gap-2 px-2">
        {'0123456789'.split('').map((d) => (
          <button key={d} onClick={() => {
            const n = (marcado + d).slice(0, 3)
            setMarcado(n)
            if (n.length === 3) {
              if (n === bien.cifras) acertar(i); else { fallar(); setMarcado('') }
            }
          }} className="grid h-11 place-items-center rounded-xl border border-line bg-card font-display text-lg">{d}</button>
        ))}
      </div>
      {!!marcado && <button onClick={() => setMarcado('')} className="mx-auto text-xs text-soft underline">borrar</button>}
    </Card>
  )
}

function Ruedas({ m, i, b, fallar, acertar }: Props<Extract<Modulo, { kind: 'claves' }>>) {
  const bien = respuesta(m, b.carcasa) as { kind: 'claves'; palabra: string }
  const [pos, setPos] = useState([0, 0, 0, 0, 0])
  const actual = pos.map((p, k) => m.ruedas[k][p]).join('')
  return (
    <Card className="grid gap-4 py-5">
      <p className="text-center text-sm text-soft">Gira hasta formar una palabra de la lista del manual.</p>
      <div className="flex items-center justify-center gap-1.5">
        {m.ruedas.map((rueda, k) => (
          <div key={k} className="grid justify-items-center gap-1">
            <button onClick={() => setPos((x) => x.map((v, j) => (j === k ? (v + rueda.length - 1) % rueda.length : v)))}
              className="text-soft">▲</button>
            <span className="grid h-12 w-10 place-items-center rounded-lg border border-line bg-card font-display text-2xl uppercase">
              {rueda[pos[k]]}
            </span>
            <button onClick={() => setPos((x) => x.map((v, j) => (j === k ? (v + 1) % rueda.length : v)))}
              className="text-soft">▼</button>
          </div>
        ))}
      </div>
      <Btn wide onClick={() => { if (actual === bien.palabra) acertar(i); else fallar() }}>Confirmar</Btn>
    </Card>
  )
}

function Interruptores({ m, i, b, fallar, acertar }: Props<Extract<Modulo, { kind: 'interruptores' }>>) {
  const bien = respuesta(m, b.carcasa) as { kind: 'interruptores'; mascara: number }
  const [estado, setEstado] = useState(m.estado)
  const mascara = estado.reduce((a, v, k) => a | (v ? 1 << k : 0), 0)
  return (
    <Card className="grid gap-4 py-5">
      <div className="mx-auto grid size-8 place-items-center rounded-full border border-line"
        style={{ background: COLOR_HEX[m.led], boxShadow: `0 0 18px ${COLOR_HEX[m.led]}80` }} />
      <p className="text-center text-sm text-soft">LED {m.led}. Déjalos como diga el manual.</p>
      <div className="flex justify-center gap-4">
        {estado.map((v, k) => (
          <button key={k} onClick={() => setEstado((x) => x.map((y, j) => (j === k ? !y : y)))}
            className="grid justify-items-center gap-1">
            <span className={cx('flex h-14 w-9 rounded-full border p-1 transition-colors', v ? 'border-accent bg-accent/25 items-start' : 'border-line bg-card items-end')}>
              <span className="size-7 rounded-full bg-ink/80" />
            </span>
            <span className="text-xs text-soft">{k + 1}</span>
          </button>
        ))}
      </div>
      <Btn wide onClick={() => { if (mascara === bien.mascara) acertar(i); else fallar() }}>Confirmar</Btn>
    </Card>
  )
}

function Cruzado({ m, i, b, st, g, fallar, acertar }: Props<Extract<Modulo, { kind: 'cruzado' }>>) {
  const r = useRoom()
  const intentos = st.intentos ?? 0
  // Al expirar la ventana, la celda cambia. Los dos la calculan igual.
  const celda = useMemo(() => {
    if (intentos === 0) return { fila: m.fila, col: m.col }
    const rr = rng((m.fila * 37 + m.col * 11 + intentos * 101) >>> 0)
    return { fila: Math.floor(rr() * 6), col: Math.floor(rr() * 6) }
  }, [intentos, m.fila, m.col])

  const desde = st.desde ?? r.now()
  const restan = Math.max(0, Math.ceil((desde + m.ventana * 1000 - r.now()) / 1000))
  const letra = TABLA_CRUZADA[celda.fila][celda.col]

  useTick(500, true)
  useEffect(() => {
    if (restan > 0) return
    fallar()
    void g.set((x) => ({ ...x, intentos: (x.intentos ?? 0) + 1, desde: r.now() }))
  }, [restan === 0]) // eslint-disable-line

  return (
    <Card className="grid gap-4 py-5">
      <div className="flex items-center justify-between px-1">
        <p className="text-sm text-soft">Fila <b className="text-ink">{celda.fila + 1}</b> · columna <b className="text-ink">{celda.col + 1}</b></p>
        <p className={cx('font-mono tabular-nums', restan <= 10 ? 'text-bad' : 'text-soft')}>{restan}s</p>
      </div>
      <p className="text-center text-sm text-soft">Dile la fila y la columna. Él mira la tabla y te canta la letra.</p>
      <div className="grid grid-cols-6 gap-1.5 px-1">
        {'ABCDFGHJKLMNPQRSTVWXYZ'.split('').map((x) => (
          <button key={x} onClick={() => {
            if (x === letra) { acertar(i); return }
            fallar()
            void g.set((y) => ({ ...y, intentos: (y.intentos ?? 0) + 1, desde: r.now() }))
          }} className="grid h-10 place-items-center rounded-lg border border-line bg-card font-display">{x}</button>
        ))}
      </div>
    </Card>
  )
}

// ————————————————————————— el manual —————————————————————————
const ORDEN: Tipo[] = ['cables', 'glifos', 'boton', 'memoria', 'morse', 'claves', 'interruptores', 'cruzado']

function Manual({ b, buscar, setBuscar }: { b: Artefacto; buscar: string; setBuscar: (s: string) => void }) {
  const [abierta, setAbierta] = useState<Tipo | null>(null)
  const q = buscar.trim().toLowerCase()

  if (abierta) {
    return (
      <div className="grid gap-3">
        <button onClick={() => setAbierta(null)} className="justify-self-start text-sm text-soft">‹ Índice</button>
        <Card className="grid gap-3">
          <p className="font-display text-xl font-semibold">{NOMBRE[abierta]}</p>
          <Seccion tipo={abierta} />
        </Card>
      </div>
    )
  }

  return (
    <div className="grid gap-3">
      <Card className="flex items-center gap-2 py-2">
        <Search size={16} className="text-soft" />
        <input
          value={buscar} onChange={(e) => setBuscar(e.target.value)}
          placeholder="Buscar: rojo, glifo, morse…"
          className="w-full bg-transparent text-sm outline-none placeholder:text-soft"
        />
      </Card>
      <p className="text-center text-xs text-soft">
        No ves el artefacto. Pregúntale qué tiene delante.
      </p>
      <div className="grid grid-cols-2 gap-2">
        {ORDEN.filter((t) => !q || NOMBRE[t].toLowerCase().includes(q)).map((t) => (
          <button key={t} onClick={() => setAbierta(t)}
            className="rounded-xl border border-line bg-card px-3 py-3 text-left text-sm">
            {NOMBRE[t]}
          </button>
        ))}
      </div>
      {!!q && <Resultados q={q} abrir={setAbierta} />}
    </div>
  )
}

/** Busca dentro del texto de las reglas, no solo en los títulos. */
function Resultados({ q, abrir }: { q: string; abrir: (t: Tipo) => void }) {
  const hits: { tipo: Tipo; texto: string }[] = []
  const mete = (tipo: Tipo, lista: { dice: string }[]) =>
    lista.forEach((x) => { if (x.dice.toLowerCase().includes(q)) hits.push({ tipo, texto: x.dice }) })
  mete('cables', REGLAS_CABLES); mete('boton', REGLAS_BOTON); mete('interruptores', REGLAS_INTERRUPTORES)
  PASOS_MEMORIA.forEach((p) => { if (p.toLowerCase().includes(q)) hits.push({ tipo: 'memoria', texto: p }) })
  if (!hits.length) return null
  return (
    <div className="grid gap-2">
      <p className="text-xs uppercase tracking-wide text-soft">En las reglas</p>
      {hits.slice(0, 8).map((h, k) => (
        <button key={k} onClick={() => abrir(h.tipo)} className="rounded-xl border border-line bg-card p-3 text-left">
          <p className="text-[11px] text-soft">{NOMBRE[h.tipo]}</p>
          <p className="text-sm">{h.texto}</p>
        </button>
      ))}
    </div>
  )
}

function Lista({ reglas }: { reglas: { dice: string }[] }) {
  return (
    <ol className="grid gap-2">
      {reglas.map((x, k) => (
        <li key={k} className="flex gap-2 text-sm">
          <span className="w-5 shrink-0 text-right text-soft">{k + 1}.</span>
          <span>{x.dice}</span>
        </li>
      ))}
    </ol>
  )
}

function Seccion({ tipo }: { tipo: Tipo }) {
  if (tipo === 'cables') return (
    <>
      <p className="text-sm text-soft">Vale la primera regla que se cumpla, leyendo de arriba abajo.</p>
      <Lista reglas={REGLAS_CABLES} />
    </>
  )
  if (tipo === 'boton') return (
    <>
      <p className="text-sm text-soft">Vale la primera que se cumpla. «Acaba en X» es el último dígito del reloj.</p>
      <Lista reglas={REGLAS_BOTON} />
    </>
  )
  if (tipo === 'interruptores') return (
    <>
      <p className="text-sm text-soft">Vale la primera que se cumpla. Los que no se nombran van abajo.</p>
      <Lista reglas={REGLAS_INTERRUPTORES} />
    </>
  )
  if (tipo === 'memoria') return (
    <>
      <p className="text-sm text-soft">Cuatro etapas. La pantalla dice un número; los botones llevan etiquetas.</p>
      <ol className="grid gap-2">
        {PASOS_MEMORIA.map((p, k) => (
          <li key={k} className="flex gap-2 text-sm"><span className="w-5 shrink-0 text-right text-soft">{k + 1}.</span><span>{p}</span></li>
        ))}
      </ol>
      <p className="text-xs text-soft">«Posición» es el sitio, de izquierda a derecha. «Etiqueta» es el número escrito encima.</p>
    </>
  )
  if (tipo === 'glifos') return (
    <>
      <p className="text-sm text-soft">Busca la única columna que contenga los cuatro glifos. Ese es el orden.</p>
      <div className="grid gap-2">
        {COLUMNAS.map((col, k) => (
          <div key={k} className="flex items-center gap-2 rounded-xl border border-line p-2">
            <span className="w-4 text-xs text-soft">{k + 1}</span>
            {col.map((x) => <span key={x} className="text-ink/90"><G g={x} size={20} /></span>)}
          </div>
        ))}
      </div>
    </>
  )
  if (tipo === 'morse') return (
    <>
      <p className="text-sm text-soft">Traduce la palabra y busca sus tres cifras.</p>
      <div className="grid grid-cols-4 gap-x-3 gap-y-1 text-xs">
        {Object.entries(MORSE).map(([l, c]) => (
          <span key={l}><b className="uppercase">{l}</b> <span className="font-mono text-soft">{c}</span></span>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-x-3 gap-y-1 pt-1 text-sm">
        {Object.entries(FRECUENCIAS).map(([p, n]) => (
          <span key={p}>{p} <b className="font-mono">{n}</b></span>
        ))}
      </div>
    </>
  )
  if (tipo === 'claves') return (
    <>
      <p className="text-sm text-soft">Solo una de estas palabras se puede formar con las ruedas.</p>
      <div className="grid grid-cols-3 gap-x-3 gap-y-1 text-sm">
        {CLAVES.map((p) => <span key={p}>{p}</span>)}
      </div>
    </>
  )
  return (
    <>
      <p className="text-sm text-soft">Te dirá una fila y una columna. Cántale la letra.</p>
      <div className="overflow-x-auto">
        <table className="w-full text-center text-sm">
          <thead><tr className="text-soft"><th /> {[1, 2, 3, 4, 5, 6].map((c) => <th key={c} className="py-1 font-normal">{c}</th>)}</tr></thead>
          <tbody>
            {TABLA_CRUZADA.map((fila, k) => (
              <tr key={k}>
                <td className="text-soft">{k + 1}</td>
                {fila.map((x, j) => <td key={j} className="py-1 font-display">{x}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-soft">Si tarda demasiado, la celda cambia y cuenta un fallo.</p>
    </>
  )
}
