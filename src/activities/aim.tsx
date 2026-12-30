import { useEffect, useRef, useState } from 'react'
import { Card } from '../ui/kit'
import type { Game } from '../lib/room'
import type { Slot } from '../lib/types'
import { Done, Score } from './shared'
import { feel } from '../lib/feel'
import { seeded } from '../lib/util'

/**
 * Los tres juegos de puntería comparten el mismo lanzamiento: se arrastra hacia
 * atrás y se suelta. El vuelo sale de dos números (ángulo y fuerza), así que
 * basta con mandárselos al otro teléfono para que vea exactamente el mismo tiro.
 */
export type Modo = 'pong' | 'skee' | 'canasta'
const CAMPO = { w: 100, h: 150 }
const SALIDA = { x: 50, y: 138 }

interface Tiro { ang: number; p: number; n: number; de: Slot }
interface Estado {
  turno?: Slot
  puntos?: Partial<Record<Slot, number>>
  tiros?: Partial<Record<Slot, number>>
  caidos?: number[]      // vasos hundidos
  ultimo?: Tiro
  fin?: boolean
}

const TIROS_POR_UNO: Record<Modo, number> = { pong: 999, skee: 9, canasta: 10 }

/** Dónde cae la pelota y qué altura lleva en cada momento del vuelo. */
function vuelo(ang: number, p: number) {
  const d = 34 + p * 116
  const fin = { x: SALIDA.x + Math.cos(ang) * d, y: SALIDA.y + Math.sin(ang) * d }
  const alto = 9 + p * 17
  const dura = 520 + p * 420
  return { fin, alto, dura }
}
const posicion = (ang: number, p: number, t: number) => {
  const { fin, alto } = vuelo(ang, p)
  return {
    x: SALIDA.x + (fin.x - SALIDA.x) * t,
    y: SALIDA.y + (fin.y - SALIDA.y) * t,
    z: 4 * alto * t * (1 - t),
  }
}

/** Los diez vasos del pong, en triángulo. */
function vasos(): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = []
  const sep = 11.4, arriba = 26
  for (let fila = 0; fila < 4; fila++) for (let i = 0; i <= fila; i++)
    out.push({ x: 50 + (i - fila / 2) * sep, y: arriba + fila * sep * 0.88 })
  return out
}
const RV = 5.1           // radio de boca del vaso
const ANILLOS = [        // skeeball: radio y puntos, de dentro a fuera
  { r: 5.5, pts: 100 }, { r: 11, pts: 50 }, { r: 17.5, pts: 20 }, { r: 25, pts: 10 },
]
const CENTRO_SKEE = { x: 50, y: 32 }

export function Aim({ g, modo }: { g: Game; modo: Modo }) {
  const lienzo = useRef<HTMLCanvasElement>(null)
  const st: Estado = g.st ?? {}
  const turno: Slot = (st.turno ?? g.s.created_by) as Slot
  const esMio = turno === g.me && !st.fin
  const caidos = st.caidos ?? []
  const puntos = { 1: st.puntos?.[1] ?? 0, 2: st.puntos?.[2] ?? 0 } as Record<Slot, number>

  const [apunta, setApunta] = useState<{ ang: number; p: number } | null>(null)
  const volando = useRef<{ ang: number; p: number; t0: number; de: Slot } | null>(null)
  const ultimoVisto = useRef(0)
  const [aviso, setAviso] = useState('')

  // La canasta se mueve: así no vale repetir el mismo tiro
  const aro = (() => {
    if (modo !== 'canasta') return CENTRO_SKEE
    const rnd = seeded((Number(g.cfg.seed) || 1) + (st.tiros?.[1] ?? 0) + (st.tiros?.[2] ?? 0) * 31)
    return { x: 24 + rnd() * 52, y: 24 + rnd() * 16 }
  })()

  /** Reproduce el tiro que llega del otro teléfono. */
  useEffect(() => {
    const t = st.ultimo
    if (!t || t.n <= ultimoVisto.current) return
    ultimoVisto.current = t.n
    if (t.de === g.me) return            // el mío ya lo vi al lanzarlo
    volando.current = { ang: t.ang, p: t.p, t0: performance.now(), de: t.de }
    animar()
  }) // eslint-disable-line

  useEffect(() => { dibujar(0) }) // eslint-disable-line

  function animar() {
    const paso = () => {
      const v = volando.current
      if (!v) { dibujar(0); return }
      const { dura } = vuelo(v.ang, v.p)
      const t = Math.min(1, (performance.now() - v.t0) / dura)
      dibujar(t)
      if (t < 1) requestAnimationFrame(paso)
      else { volando.current = null; dibujar(0) }
    }
    requestAnimationFrame(paso)
  }

  function dibujar(t: number) {
    const c = lienzo.current
    if (!c) return
    const ctx = c.getContext('2d')!
    const esc = c.width / CAMPO.w
    ctx.save(); ctx.scale(esc, esc)
    ctx.clearRect(0, 0, CAMPO.w, CAMPO.h)

    // Suelo
    const g1 = ctx.createLinearGradient(0, 0, 0, CAMPO.h)
    if (modo === 'pong') { g1.addColorStop(0, '#2a1f52'); g1.addColorStop(1, '#4a3a86') }
    else if (modo === 'skee') { g1.addColorStop(0, '#13414a'); g1.addColorStop(1, '#1d6b6b') }
    else { g1.addColorStop(0, '#5a3a1e'); g1.addColorStop(1, '#8a5a2e') }
    ctx.fillStyle = g1
    ctx.fillRect(0, 0, CAMPO.w, CAMPO.h)

    if (modo === 'pong') {
      vasos().forEach((v, i) => {
        if (caidos.includes(i)) return
        ctx.beginPath(); ctx.ellipse(v.x, v.y + 1.2, RV, RV * 0.62, 0, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fill()
        ctx.beginPath(); ctx.ellipse(v.x, v.y, RV, RV * 0.62, 0, 0, Math.PI * 2)
        ctx.fillStyle = '#d8402f'; ctx.fill()
        ctx.beginPath(); ctx.ellipse(v.x, v.y, RV * 0.74, RV * 0.46, 0, 0, Math.PI * 2)
        ctx.fillStyle = '#2b1a30'; ctx.fill()
      })
    } else if (modo === 'skee') {
      for (const a of [...ANILLOS].reverse()) {
        ctx.beginPath(); ctx.ellipse(CENTRO_SKEE.x, CENTRO_SKEE.y, a.r, a.r * 0.66, 0, 0, Math.PI * 2)
        ctx.fillStyle = a.pts === 100 ? '#f2c230' : a.pts === 50 ? '#e58228' : a.pts === 20 ? '#8fe0bd' : '#2f6fd0'
        ctx.fill()
        ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.5; ctx.stroke()
        ctx.fillStyle = 'rgba(0,0,0,.6)'
        ctx.font = 'bold 3.4px system-ui'; ctx.textAlign = 'center'
        ctx.fillText(String(a.pts), CENTRO_SKEE.x, CENTRO_SKEE.y - a.r * 0.66 + 4)
      }
    } else {
      ctx.beginPath(); ctx.ellipse(aro.x, aro.y + 1.5, 8.5, 5.2, 0, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fill()
      ctx.beginPath(); ctx.ellipse(aro.x, aro.y, 8.5, 5.2, 0, 0, Math.PI * 2)
      ctx.strokeStyle = '#e8622c'; ctx.lineWidth = 1.6; ctx.stroke()
      ctx.beginPath(); ctx.ellipse(aro.x, aro.y + 3, 7, 4.2, 0, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 0.6; ctx.stroke()
    }

    // Guía mientras se apunta
    if (apunta && esMio && !volando.current) {
      // Solo el arranque del tiro: la dirección y la fuerza se ven, pero dónde
      // cae no. Si se enseñara el punto de caída no habría nada que acertar.
      ctx.setLineDash([1.6, 2.4]); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 0.6
      ctx.beginPath()
      for (let k = 0; k <= 10; k++) {
        const q = posicion(apunta.ang, apunta.p, (k / 10) * 0.22)
        if (k === 0) ctx.moveTo(q.x, q.y - q.z); else ctx.lineTo(q.x, q.y - q.z)
      }
      ctx.stroke(); ctx.setLineDash([])
      // La goma de la honda, hacia atrás
      ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 0.8
      ctx.beginPath()
      ctx.moveTo(SALIDA.x, SALIDA.y)
      ctx.lineTo(SALIDA.x - Math.cos(apunta.ang) * apunta.p * 34, SALIDA.y - Math.sin(apunta.ang) * apunta.p * 34)
      ctx.stroke()
      // Barra de fuerza
      ctx.fillStyle = 'rgba(0,0,0,.35)'
      ctx.fillRect(5, CAMPO.h - 10, 26, 3)
      ctx.fillStyle = apunta.p > 0.85 ? '#ff9c9c' : '#8fe0bd'
      ctx.fillRect(5, CAMPO.h - 10, 26 * apunta.p, 3)
    }

    // Pelota
    const v = volando.current
    const q = v ? posicion(v.ang, v.p, t) : { ...SALIDA, z: 0 }
    ctx.beginPath(); ctx.ellipse(q.x, q.y, 2.4 - q.z * 0.03, 1.5 - q.z * 0.02, 0, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.fill()
    const rad = 2.6 + q.z * 0.075
    ctx.beginPath(); ctx.arc(q.x, q.y - q.z, rad, 0, Math.PI * 2)
    ctx.fillStyle = modo === 'canasta' ? '#e8862c' : '#f6f4ef'
    ctx.fill()
    ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 0.35; ctx.stroke()
    ctx.restore()
  }

  const enCampo = (e: React.PointerEvent) => {
    const caja = lienzo.current!.getBoundingClientRect()
    return { x: ((e.clientX - caja.left) / caja.width) * CAMPO.w, y: ((e.clientY - caja.top) / caja.height) * CAMPO.h }
  }
  // Se arrastra hacia atrás, como una honda: el tiro sale al revés del arrastre
  function mover(e: React.PointerEvent) {
    if (!esMio || volando.current) return
    const q = enCampo(e)
    const dx = SALIDA.x - q.x, dy = SALIDA.y - q.y
    const d = Math.hypot(dx, dy)
    if (d < 3) return
    setApunta({ ang: Math.atan2(dy, dx), p: Math.max(0.05, Math.min(1, d / 78)) })
  }
  function soltar() {
    if (!esMio || volando.current || !apunta) return
    lanzar(apunta.ang, apunta.p)
    setApunta(null)
  }

  function lanzar(ang: number, p: number) {
    const n = (st.ultimo?.n ?? 0) + 1
    volando.current = { ang, p, t0: performance.now(), de: g.me }
    ultimoVisto.current = n
    feel.tap()
    animar()
    void g.set((x) => ({ ...x, ultimo: { ang, p, n, de: g.me } }))
    const { dura } = vuelo(ang, p)
    setTimeout(() => resolver(ang, p), dura + 60)
  }

  function resolver(ang: number, p: number) {
    const caida = vuelo(ang, p).fin
    const yo = g.me, otro = g.you
    let gana = 0, texto = ''
    let nuevosCaidos = caidos

    if (modo === 'pong') {
      const i = vasos().findIndex((v, k) => !caidos.includes(k) && Math.hypot(v.x - caida.x, (v.y - caida.y) / 0.72) < RV * 0.92)
      if (i >= 0) { nuevosCaidos = [...caidos, i]; gana = 1; texto = '¡Dentro!' } else texto = 'Fuera'
    } else if (modo === 'skee') {
      const d = Math.hypot(caida.x - CENTRO_SKEE.x, (caida.y - CENTRO_SKEE.y) / 0.66)
      const a = ANILLOS.find((x) => d < x.r)
      gana = a?.pts ?? 0
      texto = a ? `${a.pts} puntos` : 'Nada'
    } else {
      const d = Math.hypot((caida.x - aro.x) / 1.6, caida.y - aro.y)
      gana = d < 4.4 ? 1 : 0
      texto = gana ? '¡Canasta!' : 'Rebote'
    }
    feel[gana ? 'ok' : 'fail']()
    setAviso(texto)
    setTimeout(() => setAviso(''), 1600)

    const tiros = { ...(st.tiros ?? {}), [yo]: (st.tiros?.[yo] ?? 0) + 1 }
    const marca = { ...puntos, [yo]: puntos[yo] + gana }
    const limite = TIROS_POR_UNO[modo]
    const acabado = modo === 'pong'
      ? nuevosCaidos.length >= 10
      : (tiros[1] ?? 0) >= limite && (tiros[2] ?? 0) >= limite

    void g.set((x) => ({
      ...x, puntos: marca, tiros, caidos: nuevosCaidos,
      turno: modo === 'pong' && gana ? yo : otro,
      fin: acabado,
    }))

    if (acabado) {
      const ganador: Slot | null = marca[1] === marca[2] ? null : marca[1] > marca[2] ? 1 : 2
      if (ganador) g.award('partida', ganador, 3)
      void g.finish(`${marca[1]} a ${marca[2]}`)
    }
  }

  if (g.s.status === 'done') {
    return <Done g={g}><Score g={g} points={puntos} title={TITULO[modo]} /></Done>
  }

  const restan = modo === 'pong' ? `${10 - caidos.length} vasos` : `${Math.max(0, TIROS_POR_UNO[modo] - (st.tiros?.[g.me] ?? 0))} tiros tuyos`

  return (
    <div className="grid gap-3">
      <Card className="flex items-center justify-between gap-3 py-2.5 text-sm">
        <span className={turno === 1 ? 'font-semibold text-accent' : 'text-soft'}>
          {g.names[1]} · {puntos[1]}
        </span>
        <span className="text-xs text-soft">{restan}</span>
        <span className={turno === 2 ? 'font-semibold text-accent' : 'text-soft'}>
          {g.names[2]} · {puntos[2]}
        </span>
      </Card>

      <canvas
        ref={lienzo}
        width={CAMPO.w * 8}
        height={CAMPO.h * 8}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); mover(e) }}
        onPointerMove={mover}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        className="mx-auto block w-full max-w-[min(100%,calc(60vh*0.667))] touch-none rounded-2xl border border-line"
        style={{ aspectRatio: `${CAMPO.w} / ${CAMPO.h}` }}
      />

      <p className="min-h-6 text-center text-sm">
        {aviso ? <span className="font-semibold text-accent">{aviso}</span>
          : esMio ? <span className="text-soft">Arrastra hacia atrás desde la pelota y suelta</span>
          : <span className="text-soft">Tira {g.youName}</span>}
      </p>
    </div>
  )
}

const TITULO: Record<Modo, string> = { pong: 'Cup pong', skee: 'Skeeball', canasta: 'Canasta' }
