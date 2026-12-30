import { useEffect, useRef, useState } from 'react'
import { Check, Eraser, Heart, Images } from 'lucide-react'
import { Btn, cx } from '../ui/kit'
import { useRoom } from '../lib/room'
import type { Game } from '../lib/room'
import { feel } from '../lib/feel'
import { LAMINAS, PALETA } from '../content/laminas'

/** Pinta las manchas sobre un lienzo a partir de la lámina. Lo usan el juego y
 *  la galería de lo guardado. */
function pintarEn(canvas: HTMLCanvasElement, lamina: string, manchas: Mancha[], onListo?: () => void) {
  const img = new Image()
  img.onload = () => {
    const off = document.createElement('canvas')
    off.width = W; off.height = W
    const octx = off.getContext('2d', { willReadFrequently: true })!
    octx.drawImage(img, 0, 0, W, W)
    const d = octx.getImageData(0, 0, W, W).data
    const muro = new Uint8Array(W * W)
    for (let i = 0, q = 3; i < muro.length; i++, q += 4) muro[i] = d[q] > 110 ? 1 : 0
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!
    const capa = ctx.createImageData(W, W)
    for (const m of manchas) llenar(capa.data, muro, m)
    ctx.putImageData(capa, 0, 0)
    onListo?.()
  }
  img.src = `color/${lamina}.png`
}

/** Relleno por franjas: rápido incluso en un teléfono viejo. */
function llenar(p: Uint8ClampedArray, muro: Uint8Array, { x, y, c }: Mancha) {
  if (x < 0 || y < 0 || x >= W || y >= W) return
  const i0 = y * W + x
  if (muro[i0]) return
  const col = PALETA[c] ?? PALETA[0]
  const R = parseInt(col.slice(1, 3), 16), G = parseInt(col.slice(3, 5), 16), B = parseInt(col.slice(5, 7), 16)
  const dentro = (i: number) => !muro[i] && !(p[i * 4] === R && p[i * 4 + 1] === G && p[i * 4 + 2] === B && p[i * 4 + 3] === 255)
  if (!dentro(i0)) return
  const pila: number[] = [i0]
  while (pila.length) {
    const i = pila.pop()!
    if (!dentro(i)) continue
    const fila = Math.floor(i / W) * W
    let izq = i, der = i
    while (izq > fila && dentro(izq - 1)) izq--
    while (der < fila + W - 1 && dentro(der + 1)) der++
    for (let k = izq; k <= der; k++) {
      const q = k * 4
      p[q] = R; p[q + 1] = G; p[q + 2] = B; p[q + 3] = 255
      if (k - W >= 0 && dentro(k - W)) pila.push(k - W)
      if (k + W < W * W && dentro(k + W)) pila.push(k + W)
    }
  }
}

/** Un dibujo terminado, tal como quedó. */
export function SavedArt({ art }: { art: { lamina?: string; manchas?: Mancha[] } }) {
  const c = useRef<HTMLCanvasElement>(null)
  useEffect(() => { if (c.current && art?.lamina) pintarEn(c.current, art.lamina, art.manchas ?? []) }, [art?.lamina, art?.manchas?.length]) // eslint-disable-line
  if (!art?.lamina) return null
  return (
    <span className="relative mt-2 block overflow-hidden rounded-xl border border-line bg-white">
      <canvas ref={c} width={W} height={W} className="block w-full" />
      <img src={`color/${art.lamina}.png`} alt="" className="pointer-events-none absolute inset-0 size-full" />
    </span>
  )
}

/** Tamaño al que se trabaja el relleno. Menos píxeles, relleno instantáneo. */
const W = 720

interface Mancha { x: number; y: number; c: number }

/**
 * Colorear encima del dibujo: se toca una zona y se llena hasta topar con el
 * trazo. Los dos teléfonos hacen el mismo cálculo sobre la misma imagen, así
 * que basta con mandarse el punto y el color.
 */
export function Pintar({ g }: { g: Game }) {
  const r = useRoom()
  const [guardado, setGuardado] = useState(false)
  // La lámina vive en el estado compartido: si uno cambia de dibujo, cambia en los dos.
  const lamina = String(g.st.lamina ?? '')
  const lienzo = useRef<HTMLCanvasElement>(null)
  const muro = useRef<Uint8Array | null>(null)      // dónde hay trazo
  const pintura = useRef<ImageData | null>(null)
  const [listo, setListo] = useState(false)
  const [color, setColor] = useState(2)
  const [eligiendo, setEligiendo] = useState(false)
  const hechas = useRef(0)

  const manchas: Mancha[] = g.st.manchas ?? []

  // Cargar el dibujo y sacar de él dónde están las líneas
  useEffect(() => {
    let vivo = true
    setListo(false)
    const img = new Image()
    img.onload = () => {
      if (!vivo) return
      const c = lienzo.current
      if (!c) return
      const off = document.createElement('canvas')
      off.width = W; off.height = W
      const octx = off.getContext('2d', { willReadFrequently: true })!
      octx.drawImage(img, 0, 0, W, W)
      const d = octx.getImageData(0, 0, W, W).data
      const m = new Uint8Array(W * W)
      for (let i = 0, p = 3; i < m.length; i++, p += 4) m[i] = d[p] > 110 ? 1 : 0
      muro.current = m
      const ctx = c.getContext('2d', { willReadFrequently: true })!
      pintura.current = ctx.createImageData(W, W)
      hechas.current = 0
      setListo(true)
    }
    if (!lamina) return () => { vivo = false }
    img.src = `color/${lamina}.png`
    return () => { vivo = false }
  }, [lamina])

  // Aplicar las manchas que falten (las propias y las que llegan del otro)
  useEffect(() => {
    if (!listo || !pintura.current || !muro.current) return
    for (let i = hechas.current; i < manchas.length; i++) rellenar(manchas[i])
    hechas.current = manchas.length
    volcar()
  }, [listo, manchas.length, lamina]) // eslint-disable-line

  const rellenar = (m: Mancha) => llenar(pintura.current!.data, muro.current!, m)

  function volcar() {
    const c = lienzo.current
    if (!c || !pintura.current) return
    c.getContext('2d')!.putImageData(pintura.current, 0, 0)
  }

  function tocar(e: React.PointerEvent) {
    if (!listo) return
    const caja = lienzo.current!.getBoundingClientRect()
    const x = Math.round(((e.clientX - caja.left) / caja.width) * W)
    const y = Math.round(((e.clientY - caja.top) / caja.height) * W)
    if (muro.current![y * W + x]) return               // ha tocado una línea
    const m: Mancha = { x, y, c: color }
    feel.tap()
    rellenar(m); hechas.current++; volcar()
    void g.set((st) => ({ ...st, manchas: [...(st.manchas ?? []), m].slice(-400) }))
  }

  if (!lamina || eligiendo) {
    return (
      <div className="grid gap-3">
        <p className="text-sm text-soft">Elijan uno. Lo pintan los dos a la vez.</p>
        <div className="grid grid-cols-3 gap-2">
          {LAMINAS.map((l) => (
            <button key={l.id} onClick={() => { feel.tap(); setEligiendo(false); void g.set((st) => ({ ...st, lamina: l.id, manchas: [] })) }}
              className="grid gap-1 rounded-xl border border-line bg-white p-1 active:scale-95">
              <img src={`color/${l.id}.png`} alt={l.nombre} loading="lazy" className="aspect-square w-full object-contain" />
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-3">
      <div className="relative mx-auto w-full max-w-[min(100%,calc(58vh))] overflow-hidden rounded-2xl border border-line bg-white">
        <canvas ref={lienzo} width={W} height={W} onPointerDown={tocar}
          className="block w-full touch-none" style={{ aspectRatio: '1 / 1' }} />
        <img src={`color/${lamina}.png`} alt="" className="pointer-events-none absolute inset-0 size-full" />
      </div>

      <div className="flex flex-wrap justify-center gap-1.5">
        {PALETA.map((c, i) => (
          <button key={c} onClick={() => { setColor(i); feel.tap() }} aria-label={`color ${i + 1}`}
            className={cx('size-8 rounded-full border-2 transition', color === i ? 'scale-110 border-ink' : 'border-black/20')}
            style={{ background: c }}>
            {color === i && <Check size={14} className="mx-auto" color={i < 5 || i === 9 || i === 13 ? '#333' : '#fff'} />}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Btn look="soft" onClick={() => { setEligiendo(true) }}><Images size={16} /> Otro</Btn>
        <Btn look="soft" disabled={guardado || !manchas.length}
          onClick={async () => {
            await r.guard(r.addItem('memory', { title: nombreDe(lamina), art: { lamina, manchas } }))
            setGuardado(true); feel.ok()
          }}><Heart size={16} /> {guardado ? 'Guardado' : 'Guardar'}</Btn>
        <Btn look="soft" onClick={() => {
          if (!pintura.current) return
          pintura.current.data.fill(0); hechas.current = 0; volcar()
          void g.set((st) => ({ ...st, manchas: [] }))
        }}><Eraser size={16} /> Borrar</Btn>
      </div>
      <p className="text-center text-xs text-soft">Toca una zona para llenarla. Lo que pintes lo ve {g.youName} al momento.</p>
    </div>
  )
}

/** El nombre de una lámina, para el recuerdo guardado. */
export function nombreDe(id: string) {
  return LAMINAS.find((l) => l.id === id)?.nombre ?? 'Nuestro dibujo'
}
