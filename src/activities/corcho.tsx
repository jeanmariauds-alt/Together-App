import { useEffect, useRef, useState } from 'react'
import { Pin, Plus, Spline, Trash2, X } from 'lucide-react'
import { cx } from '../ui/kit'
import { useRoom } from '../lib/room'
import type { Game } from '../lib/room'
import { feel } from '../lib/feel'
import type { Entry, PhoneCase, Side } from '../content/case-format'

/**
 * El tablero de corcho: la pared compartida.
 *
 * Aquí la app no opina. No marca qué pistas valen ni avisa de nada: solo
 * sostiene lo que los dos decidan colgar. Lo que se fija, dónde se coloca, qué
 * se une con hilo y qué se escribe en un papelito es cosa suya.
 */

export const TOPE = 30

export interface Chincheta {
  id: string
  /** Una pieza del caso, o un papelito escrito a mano. */
  ref?: string
  texto?: string
  /** Posición en porcentaje del tablero, para que escale con la pantalla. */
  x: number
  y: number
  de: Side
}
export type Hilo = [string, string]

/** Lo que el tablero guarda dentro del estado de la partida. */
export interface Tablero { chinchetas?: Chincheta[]; hilos?: Hilo[] }

const ALTO = 520   // alto del lienzo en px; el ancho lo pone el contenedor

/**
 * Dónde cae una tarjeta nueva. Se reparten en rejilla, con un empujoncito que
 * depende del sitio, para que parezca puesta a mano y no se tapen entre ellas.
 * Nada de azar: los dos teléfonos tienen que colocarla en el mismo sitio.
 */
export function hueco(n: number): { x: number; y: number } {
  // Dos columnas: con tarjetas del 36% del ancho, tres se pisarían.
  const col = n % 2, fila = Math.floor(n / 2) % 5, vuelta = Math.floor(n / 10)
  const x = 30 + col * 40 + ((n * 7) % 5) - 2 + vuelta * 4
  const y = 12 + fila * 19 + ((n * 11) % 5) - 2 + vuelta * 3
  return { x: Math.max(22, Math.min(78, x)), y: Math.max(9, Math.min(91, y)) }
}

export function Corcho({ g, caso, lado }: { g: Game; caso: PhoneCase; lado: Side }) {
  const r = useRoom()
  const st = (g.st ?? {}) as Tablero
  const chinchetas = st.chinchetas ?? []
  const hilos = st.hilos ?? []

  const caja = useRef<HTMLDivElement>(null)
  const [moviendo, setMoviendo] = useState<{ id: string; x: number; y: number } | null>(null)
  const [uniendo, setUniendo] = useState<string | null>(null)
  const [modoHilo, setModoHilo] = useState(false)
  const [escribiendo, setEscribiendo] = useState(false)
  const [texto, setTexto] = useState('')
  const [fantasma, setFantasma] = useState<Record<string, { x: number; y: number }>>({})

  // Mientras el otro arrastra, su tarjeta se mueve aquí sin escribir en la base
  useRoomDrag(setFantasma)

  const piezaDe = (ref?: string) => caso.entries.find((e) => e.id === ref)

  const guardar = (f: (t: Chincheta[]) => Chincheta[]) =>
    void g.set((x) => ({ ...x, chinchetas: f((x as Tablero).chinchetas ?? []) }))

  const quitar = (id: string) => {
    feel.tap()
    void g.set((x) => {
      const t = x as Tablero
      return {
        ...x,
        chinchetas: (t.chinchetas ?? []).filter((c) => c.id !== id),
        hilos: (t.hilos ?? []).filter(([a, b]) => a !== id && b !== id),
      }
    })
  }

  const unir = (id: string) => {
    if (!uniendo) { setUniendo(id); return }
    if (uniendo === id) { setUniendo(null); return }
    const par: Hilo = [uniendo, id]
    setUniendo(null)
    setModoHilo(false)
    feel.ok()
    void g.set((x) => {
      const t = x as Tablero
      const ya = (t.hilos ?? []).some(([a, b]) => (a === par[0] && b === par[1]) || (a === par[1] && b === par[0]))
      return ya ? x : { ...x, hilos: [...(t.hilos ?? []), par] }
    })
  }

  const soltarHilo = (k: number) => {
    feel.tap()
    void g.set((x) => ({ ...x, hilos: ((x as Tablero).hilos ?? []).filter((_, i) => i !== k) }))
  }

  // ——— arrastre ———
  const enTablero = (e: React.PointerEvent) => {
    const c = caja.current!.getBoundingClientRect()
    return {
      x: Math.max(19, Math.min(81, ((e.clientX - c.left) / c.width) * 100)),
      y: Math.max(8, Math.min(92, ((e.clientY - c.top) / c.height) * 100)),
    }
  }
  const ultimo = useRef(0)
  const mover = (e: React.PointerEvent, id: string) => {
    const p = enTablero(e)
    setMoviendo({ id, ...p })
    const ahora = performance.now()
    if (ahora - ultimo.current > 80) { ultimo.current = ahora; r.emit('corcho', { id, ...p }) }
  }
  const soltar = () => {
    if (!moviendo) return
    const { id, x, y } = moviendo
    setMoviendo(null)
    r.emit('corcho', { id, x, y, fin: true })
    guardar((t) => t.map((c) => (c.id === id ? { ...c, x, y } : c)))
  }

  const pos = (c: Chincheta) =>
    moviendo?.id === c.id ? { x: moviendo.x, y: moviendo.y } : fantasma[c.id] ?? { x: c.x, y: c.y }

  const anadirNota = () => {
    const t = texto.trim().slice(0, 80)
    if (!t) { setEscribiendo(false); return }
    if (chinchetas.length >= TOPE) { setEscribiendo(false); return }
    feel.ok()
    const sitio = hueco(chinchetas.length)
    guardar((x) => [...x, { id: `n${Date.now().toString(36)}`, texto: t, ...sitio, de: lado }])
    setTexto(''); setEscribiendo(false)
  }

  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between px-0.5">
        <p className="text-xs text-soft">{chinchetas.length} de {TOPE} fijadas</p>
        <div className="flex gap-1.5">
          <button
            onClick={() => { setModoHilo((v) => !v); setUniendo(null) }}
            className={cx('flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs',
              modoHilo ? 'border-accent bg-accent/15 text-accent' : 'border-line text-soft')}
          >
            <Spline size={13} /> Hilo
          </button>
          <button
            onClick={() => setEscribiendo(true)}
            disabled={chinchetas.length >= TOPE}
            className="flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-xs text-soft disabled:opacity-40"
          >
            <Plus size={13} /> Nota
          </button>
        </div>
      </div>

      {modoHilo && (
        <p className="text-center text-xs text-accent">
          {uniendo ? 'Ahora toca la otra.' : 'Toca dos tarjetas para unirlas. Toca un hilo para quitarlo.'}
        </p>
      )}

      <div
        ref={caja}
        onPointerMove={(e) => { if (moviendo) mover(e, moviendo.id) }}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        className="relative touch-none overflow-hidden rounded-2xl border border-[#4a3524]"
        style={{
          height: ALTO,
          backgroundImage:
            'radial-gradient(rgba(255,255,255,.045) 1px, transparent 1px), radial-gradient(rgba(0,0,0,.25) 1px, transparent 1px)',
          backgroundSize: '7px 7px, 11px 11px',
          backgroundPosition: '0 0, 3px 4px',
          backgroundColor: '#3a2a1c',
        }}
      >
        {/* hilos, por debajo de las tarjetas */}
        <svg className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {hilos.map(([a, b], k) => {
            const ca = chinchetas.find((c) => c.id === a), cb = chinchetas.find((c) => c.id === b)
            if (!ca || !cb) return null
            const pa = pos(ca), pb = pos(cb)
            return (
              <line
                key={k} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y}
                stroke="#e2566f" strokeWidth="0.45" strokeLinecap="round" opacity={0.85}
                vectorEffect="non-scaling-stroke"
              />
            )
          })}
        </svg>
        {/* zona para tocar los hilos y quitarlos */}
        <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {hilos.map(([a, b], k) => {
            const ca = chinchetas.find((c) => c.id === a), cb = chinchetas.find((c) => c.id === b)
            if (!ca || !cb) return null
            const pa = pos(ca), pb = pos(cb)
            return (
              <line
                key={k} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y}
                stroke="transparent" strokeWidth="2.5" style={{ pointerEvents: 'stroke', cursor: 'pointer' }}
                onClick={() => soltarHilo(k)}
              />
            )
          })}
        </svg>

        {chinchetas.map((c) => {
          const p = pos(c)
          const e = piezaDe(c.ref)
          const elegida = uniendo === c.id
          return (
            <div
              key={c.id}
              onPointerDown={(ev) => {
                if (modoHilo) { unir(c.id); return }
                ev.currentTarget.setPointerCapture(ev.pointerId)
                setMoviendo({ id: c.id, x: p.x, y: p.y })
              }}
              onPointerMove={(ev) => { if (moviendo?.id === c.id) mover(ev, c.id) }}
              onPointerUp={soltar}
              // Sin las clases de translate de Tailwind: en la versión 4 son la propiedad
              // `translate`, que se suma al `transform` de abajo y desplaza el doble.
              className={cx('absolute w-[36%] max-w-[138px] touch-none select-none overflow-hidden rounded-[3px] p-2 shadow-[0_6px_14px_rgba(0,0,0,.5)]',
                elegida && 'ring-2 ring-accent')}
              style={{
                left: `${p.x}%`, top: `${p.y}%`,
                transform: `translate(-50%,-50%) rotate(${((c.id.charCodeAt(1) ?? 0) % 7) - 3}deg)`,
                background: c.texto ? '#f5e27a' : '#f4efe4',
                color: '#22201c',
              }}
            >
              <span className="absolute -top-1.5 left-1/2 size-3 -translate-x-1/2 rounded-full bg-bad shadow" />
              <button
                onClick={(ev) => { ev.stopPropagation(); quitar(c.id) }}
                onPointerDown={(ev) => ev.stopPropagation()}
                className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-black/55 text-white"
                aria-label="Quitar del tablero"
              >
                <X size={11} />
              </button>
              {c.texto ? (
                <p className="px-0.5 py-1 text-[12px] leading-snug">{c.texto}</p>
              ) : (
                <>
                  <p className="text-[11px] font-semibold leading-tight">{e?.title ?? '—'}</p>
                  {!!e?.when && <p className="text-[10px] opacity-60">{e.when}</p>}
                  <p className="mt-1 line-clamp-3 break-words text-[10px] leading-snug opacity-80">
                    {e?.text ?? e?.chat?.map((b) => b.t).join(' · ') ?? ''}
                  </p>
                </>
              )}
            </div>
          )
        })}

        {!chinchetas.length && (
          <p className="absolute inset-x-6 top-1/2 -translate-y-1/2 text-center text-sm text-[#d8c7ad]/70">
            Aquí no hay nada todavía. Cuando encuentres algo que te suene, fíjalo desde tu aparato.
          </p>
        )}
      </div>

      {escribiendo && (
        <div className="grid gap-2 rounded-2xl border border-line bg-card p-3">
          <input
            autoFocus value={texto} maxLength={80}
            onChange={(ev) => setTexto(ev.target.value)}
            onKeyDown={(ev) => { if (ev.key === 'Enter') anadirNota() }}
            placeholder="Una sospecha, en pocas palabras"
            className="w-full bg-transparent text-sm outline-none placeholder:text-soft"
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-soft">{texto.length}/80</span>
            <div className="flex gap-2">
              <button onClick={() => { setEscribiendo(false); setTexto('') }} className="text-sm text-soft">Cancelar</button>
              <button onClick={anadirNota} className="rounded-full bg-accent px-3 py-1 text-sm font-medium text-white">Colgar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/** Escucha los arrastres del otro para que su tarjeta se mueva en vivo.
 *  Va por mensaje efímero, no por la base: arrastrar escribe una sola vez, al soltar. */
function useRoomDrag(set: React.Dispatch<React.SetStateAction<Record<string, { x: number; y: number }>>>) {
  const r = useRoom()
  useEffect(() => r.on('corcho', (p) => {
    const d = p as { id: string; x: number; y: number; fin?: boolean }
    if (!d?.id) return
    set((m) => {
      if (d.fin) { const n = { ...m }; delete n[d.id]; return n }
      return { ...m, [d.id]: { x: d.x, y: d.y } }
    })
  }), [r])
}

/** El botón de chincheta que va en cada pieza abierta. */
export function Fijar({ g, e, lado }: { g: Game; e: Entry; lado: Side }) {
  const st = (g.st ?? {}) as Tablero
  const chinchetas = st.chinchetas ?? []
  const puesta = chinchetas.find((c) => c.ref === e.id)
  const lleno = chinchetas.length >= TOPE

  const alternar = () => {
    feel.tap()
    if (puesta) {
      void g.set((x) => {
        const t = x as Tablero
        return {
          ...x,
          chinchetas: (t.chinchetas ?? []).filter((c) => c.id !== puesta.id),
          hilos: (t.hilos ?? []).filter(([a, b]) => a !== puesta.id && b !== puesta.id),
        }
      })
      return
    }
    if (lleno) return
    void g.set((x) => {
      const t = (x as Tablero).chinchetas ?? []
      return { ...x, chinchetas: [...t, { id: `p${e.id}`, ref: e.id, ...hueco(t.length), de: lado }] }
    })
  }

  return (
    <button
      onClick={alternar}
      disabled={!puesta && lleno}
      className={cx('flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs disabled:opacity-40',
        puesta ? 'border-accent bg-accent/15 text-accent' : 'border-line text-soft')}
    >
      {puesta ? <Trash2 size={13} /> : <Pin size={13} />}
      {puesta ? 'Quitar del tablero' : lleno ? 'Tablero lleno' : 'Fijar en el tablero'}
    </button>
  )
}
