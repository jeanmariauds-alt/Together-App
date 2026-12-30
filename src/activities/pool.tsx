import { useEffect, useRef, useState } from 'react'
import { Card, Orb } from '../ui/kit'
import { useRoom } from '../lib/room'
import type { Game } from '../lib/room'
import type { Slot } from '../lib/types'
import { Done, Score } from './shared'
import { feel } from '../lib/feel'
import { MESA, R, TRONERA, TRONERAS, colocar, grupoDe, hueco, paso, quietas, type Bola, type Suceso } from './pool-fisica'

/** Colores de las bolas. Las rayadas usan el mismo color con una franja blanca. */
const COLOR: Record<number, string> = {
  1: '#f2c230', 2: '#2f6fd0', 3: '#d8402f', 4: '#7b4bc4', 5: '#e58228', 6: '#2f9e6b', 7: '#8d3a2a', 8: '#1a1a22',
  9: '#f2c230', 10: '#2f6fd0', 11: '#d8402f', 12: '#7b4bc4', 13: '#e58228', 14: '#2f9e6b', 15: '#8d3a2a',
}
const FUERZA_MIN = 1.6, FUERZA_MAX = 15
const SEGUNDOS = 35

/** Los tres paños. El marco y las marcas cambian con cada uno. */
const PANOS = {
  medianoche: { nombre: 'Medianoche', pano: '#15325c', claro: '#1d437a', marco: '#2a1f3d', marca: 'rgba(255,255,255,.14)' },
  esmeralda: { nombre: 'Esmeralda', pano: '#10503c', claro: '#17684e', marco: '#23301f', marca: 'rgba(255,255,255,.14)' },
  pizarra: { nombre: 'Pizarra', pano: '#3a2b58', claro: '#4b3870', marco: '#241a33', marca: 'rgba(255,255,255,.15)' },
}
type Pano = keyof typeof PANOS

type Grupos = Partial<Record<Slot, 'lisas' | 'rayadas'>>

/** Una tirada, tal y como viaja: la intención, nunca el resultado. */
interface Disparo { n: number; vx: number; vy: number; ex: number; ey: number; por: Slot }

interface Estado {
  bolas?: number[]        // i, x, y, dentro — de cuatro en cuatro
  turno?: Slot
  grupos?: Grupos
  mano?: boolean          // bola en mano: hay que colocar la blanca
  ganador?: Slot
  tiro?: number
  disparo?: Disparo
  aviso?: string
  pano?: Pano
}

const empaquetar = (bs: Bola[]) => bs.flatMap((b) => [b.i, Math.round(b.x * 1e4) / 1e4, Math.round(b.y * 1e4) / 1e4, b.dentro ? 1 : 0])
const desempaquetar = (v: number[]): Bola[] => {
  const out: Bola[] = []
  for (let i = 0; i < v.length; i += 4) out.push({ i: v[i], x: v[i + 1], y: v[i + 2], vx: 0, vy: 0, dentro: !!v[i + 3] })
  return out
}

export function Pool({ g }: { g: Game }) {
  const r = useRoom()
  const lienzo = useRef<HTMLCanvasElement>(null)
  const st: Estado = g.st ?? {}

  // Las bolas que se están pintando: van por delante del estado guardado
  // mientras rueda una tirada.
  // Importante: se parte SIEMPRE de los números que viajan en el estado, aunque
  // la mesa se acabe de colocar aquí. Si uno simulara desde las posiciones sin
  // redondear y el otro desde las redondeadas, la diferencia de 0,0001 crecería
  // choque a choque hasta que las dos mesas dejaran de coincidir.
  const bolas = useRef<Bola[]>(desempaquetar(st.bolas ?? empaquetar(colocar(Number(g.cfg.seed) || 1))))
  const rodando = useRef(false)
  const vistoDisparo = useRef(0)
  /** Número de la última tirada que se ha simulado aquí. */
  const simulado = useRef(0)

  const [mira, setMira] = useState<{ ang: number } | null>(null)
  const [fuerza, setFuerza] = useState(0)          // 0 a 1, mientras se carga
  const [efecto, setEfecto] = useState({ x: 0, y: 0 })
  const [suMira, setSuMira] = useState<{ ang: number; fuerza: number } | null>(null)
  const [queda, setQueda] = useState(SEGUNDOS)
  const [banner, setBanner] = useState('')
  const [, repinta] = useState(0)

  const espejo = useRef<Estado>(st)
  espejo.current = st

  const turno: Slot = (st.turno ?? g.s.created_by) as Slot
  const esMio = turno === g.me && !st.ganador
  const grupos: Grupos = st.grupos ?? {}
  const miGrupo = grupos[g.me]
  const terminado = !!st.ganador
  const pano = PANOS[st.pano ?? 'medianoche']

  // Primera vez: dejar la mesa guardada para que los dos vean lo mismo
  useEffect(() => {
    if (!st.bolas && g.s.status === 'active') {
      void g.set((x) => (x.bolas ? x : { ...x, bolas: empaquetar(bolas.current), turno: g.s.created_by, tiro: 0 }))
    }
  }, []) // eslint-disable-line

  // El estado manda, salvo mientras algo rueda y salvo que todavía no haya
  // alcanzado a la tirada que acabamos de simular aquí: en ese hueco las
  // posiciones buenas son las nuestras, y adoptar las guardadas devolvería las
  // bolas a donde estaban antes del tiro.
  useEffect(() => {
    if (rodando.current || !st.bolas || (st.tiro ?? 0) < simulado.current) return
    bolas.current = desempaquetar(st.bolas)
    pintar()
  }) // eslint-disable-line

  // Al cambiar de turno: reloj a cero y nada de miras viejas
  useEffect(() => {
    setQueda(SEGUNDOS); setMira(null); setFuerza(0); setEfecto({ x: 0, y: 0 }); setSuMira(null)
  }, [turno, st.tiro])

  // El reloj de tiro. Cada teléfono lleva el suyo; solo el que tira actúa al
  // agotarse, así que un desfase de reloj entre los dos no puede quitar un turno.
  useEffect(() => {
    if (terminado || rodando.current || g.s.status !== 'active') return
    const t = setInterval(() => setQueda((q) => Math.max(0, q - 1)), 1000)
    return () => clearInterval(t)
  }, [turno, st.tiro, terminado, g.s.status])

  useEffect(() => {
    if (queda > 0 || !esMio || rodando.current || terminado) return
    feel.fail()
    void g.set((x) => ({ ...x, turno: g.you, aviso: 'Se acabó el tiempo', tiro: (x.tiro ?? 0) + 1 }))
  }, [queda, esMio, terminado]) // eslint-disable-line

  // El que mira ve la mira del otro, suave y sin disparar nada
  useEffect(() => r.on('mira', (p) => {
    const d = p as { ang?: number; fuerza?: number; fin?: boolean } | null
    if (!d || turno === g.me) return
    setSuMira(d.fin || d.ang === undefined ? null : { ang: d.ang, fuerza: d.fuerza ?? 0 })
  }), [turno, g.me]) // eslint-disable-line

  // Una tirada nueva en el estado: los dos la simulan igual, cada uno en su casa
  useEffect(() => {
    const d = st.disparo
    if (!d || d.n <= vistoDisparo.current) return
    vistoDisparo.current = d.n
    if (d.por === g.me) return          // el que tiró ya la está viendo
    simulado.current = d.n
    setSuMira(null)
    correr(d.vx, d.vy, d.ex, d.ey, false)
  }, [st.disparo?.n]) // eslint-disable-line

  /** Dibuja la mesa entera. */
  function pintar() {
    const c = lienzo.current
    if (!c) return
    const ctx = c.getContext('2d')!
    const esc = c.width / MESA.w
    ctx.save()
    ctx.scale(esc, esc)
    ctx.clearRect(0, 0, MESA.w, MESA.h)

    // Paño
    ctx.fillStyle = pano.pano
    ctx.fillRect(0, 0, MESA.w, MESA.h)
    const brillo = ctx.createRadialGradient(MESA.w / 2, MESA.h * 0.42, 6, MESA.w / 2, MESA.h / 2, MESA.h * 0.72)
    brillo.addColorStop(0, 'rgba(255,255,255,.13)')
    brillo.addColorStop(0.55, 'rgba(255,255,255,.02)')
    brillo.addColorStop(1, 'rgba(0,0,0,.30)')
    ctx.fillStyle = brillo
    ctx.fillRect(0, 0, MESA.w, MESA.h)

    // Línea de saque y punto
    ctx.strokeStyle = pano.marca
    ctx.lineWidth = 0.3
    ctx.beginPath(); ctx.moveTo(0, MESA.h * 0.72); ctx.lineTo(MESA.w, MESA.h * 0.72); ctx.stroke()
    for (const y of [MESA.h * 0.28, MESA.h * 0.72]) {
      ctx.beginPath(); ctx.arc(MESA.w / 2, y, 0.7, 0, Math.PI * 2)
      ctx.fillStyle = pano.marca; ctx.fill()
    }

    // Diamantes de las bandas, como en una mesa de verdad
    ctx.fillStyle = 'rgba(255,255,255,.22)'
    const rombo = (x: number, y: number) => {
      ctx.beginPath()
      ctx.moveTo(x, y - 0.85); ctx.lineTo(x + 0.6, y); ctx.lineTo(x, y + 0.85); ctx.lineTo(x - 0.6, y)
      ctx.closePath(); ctx.fill()
    }
    for (let k = 1; k <= 3; k++) {
      const x = (MESA.w / 4) * k
      rombo(x, 1.5); rombo(x, MESA.h - 1.5)
    }
    for (let k = 1; k <= 7; k++) {
      if (k === 4) continue                      // ahí está la tronera central
      const y = (MESA.h / 8) * k
      rombo(1.5, y); rombo(MESA.w - 1.5, y)
    }

    // Troneras, con boca y sombra
    for (const [px, py] of TRONERAS) {
      const boca = ctx.createRadialGradient(px, py, TRONERA * 0.5, px, py, TRONERA * 1.5)
      boca.addColorStop(0, 'rgba(0,0,0,.85)')
      boca.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = boca
      ctx.beginPath(); ctx.arc(px, py, TRONERA * 1.5, 0, Math.PI * 2); ctx.fill()
      ctx.beginPath(); ctx.arc(px, py, TRONERA, 0, Math.PI * 2)
      ctx.fillStyle = '#07080d'; ctx.fill()
    }

    // Guías: la del que tira, y la del otro en tenue
    const guia = esMio && mira ? { ang: mira.ang, fuerte: true } : suMira ? { ang: suMira.ang, fuerte: false } : null
    if (guia && !rodando.current && !st.mano && !terminado) dibujarGuia(ctx, guia.ang, guia.fuerte)

    // Bolas
    for (const b of bolas.current) {
      if (b.dentro) continue
      bola(ctx, b.x, b.y, b.i)
    }
    ctx.restore()
  }

  /** Línea de puntería, bola fantasma y hacia dónde sale cada una. */
  function dibujarGuia(ctx: CanvasRenderingContext2D, ang: number, fuerte: boolean) {
    const blanca = bolas.current.find((b) => b.i === 0)
    if (!blanca || blanca.dentro) return
    const dx = Math.cos(ang), dy = Math.sin(ang)
    const alfa = fuerte ? 1 : 0.35

    // ¿A qué bola llega y dónde la toca?
    let mejor = Infinity, obj: Bola | null = null
    for (const b of bolas.current) {
      if (b.dentro || b.i === 0) continue
      const ox = b.x - blanca.x, oy = b.y - blanca.y
      const proy = ox * dx + oy * dy
      if (proy <= 0) continue
      const perp2 = ox * ox + oy * oy - proy * proy
      const rr = (R * 2) ** 2
      if (perp2 > rr) continue
      const t = proy - Math.sqrt(rr - perp2)
      if (t < mejor) { mejor = t; obj = b }
    }

    let t = mejor
    let banda: { nx: number; ny: number } | null = null
    if (!isFinite(t)) {
      t = Infinity
      if (dx > 0) { const v = (MESA.w - R - blanca.x) / dx; if (v < t) { t = v; banda = { nx: -1, ny: 0 } } }
      if (dx < 0) { const v = (R - blanca.x) / dx; if (v < t) { t = v; banda = { nx: 1, ny: 0 } } }
      if (dy > 0) { const v = (MESA.h - R - blanca.y) / dy; if (v < t) { t = v; banda = { nx: 0, ny: -1 } } }
      if (dy < 0) { const v = (R - blanca.y) / dy; if (v < t) { t = v; banda = { nx: 0, ny: 1 } } }
    }
    const cx = blanca.x + dx * t, cy = blanca.y + dy * t

    // Línea principal, punteada
    ctx.strokeStyle = `rgba(255,255,255,${0.7 * alfa})`
    ctx.lineWidth = 0.38
    ctx.setLineDash([1.8, 1.8])
    ctx.beginPath(); ctx.moveTo(blanca.x, blanca.y); ctx.lineTo(cx, cy); ctx.stroke()
    ctx.setLineDash([])

    // Fantasma de contacto
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(255,255,255,${0.55 * alfa})`; ctx.lineWidth = 0.3; ctx.stroke()

    if (obj) {
      // Por dónde sale la bola tocada, y por dónde se va la blanca
      const ox = obj.x - cx, oy = obj.y - cy
      const d = Math.sqrt(ox * ox + oy * oy) || 1
      const ux = ox / d, uy = oy / d
      ctx.strokeStyle = `rgba(255,214,120,${0.85 * alfa})`
      ctx.lineWidth = 0.42
      ctx.beginPath(); ctx.moveTo(obj.x, obj.y); ctx.lineTo(obj.x + ux * 13, obj.y + uy * 13); ctx.stroke()

      const tx = dx - ux * (dx * ux + dy * uy), ty = dy - uy * (dx * ux + dy * uy)
      const tl = Math.sqrt(tx * tx + ty * ty)
      if (tl > 0.02) {
        ctx.strokeStyle = `rgba(255,255,255,${0.4 * alfa})`
        ctx.lineWidth = 0.28
        ctx.setLineDash([1.2, 1.6])
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + (tx / tl) * 9, cy + (ty / tl) * 9); ctx.stroke()
        ctx.setLineDash([])
      }
    } else if (banda) {
      // Rebote corto
      const rx = dx - 2 * (dx * banda.nx + dy * banda.ny) * banda.nx
      const ry = dy - 2 * (dx * banda.nx + dy * banda.ny) * banda.ny
      ctx.strokeStyle = `rgba(255,255,255,${0.3 * alfa})`
      ctx.lineWidth = 0.28
      ctx.setLineDash([1.2, 1.6])
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + rx * 11, cy + ry * 11); ctx.stroke()
      ctx.setLineDash([])
    }

    // El taco, detrás de la blanca, separado según la fuerza cargada
    if (fuerte) {
      const atras = 3.4 + fuerza * 9
      const x0 = blanca.x - dx * atras, y0 = blanca.y - dy * atras
      const x1 = blanca.x - dx * (atras + 42), y1 = blanca.y - dy * (atras + 42)
      const mad = ctx.createLinearGradient(x0, y0, x1, y1)
      mad.addColorStop(0, '#f0ddc0'); mad.addColorStop(0.08, '#caa06a'); mad.addColorStop(1, '#6b4a2c')
      ctx.strokeStyle = mad; ctx.lineWidth = 1.5; ctx.lineCap = 'round'
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke()
      ctx.strokeStyle = '#8ecae6'; ctx.lineWidth = 1.5
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 - dx * 1.4, y0 - dy * 1.4); ctx.stroke()
    }
  }

  /** Una bola, con su sombra, su brillo y su número. */
  function bola(ctx: CanvasRenderingContext2D, x: number, y: number, i: number) {
    ctx.beginPath(); ctx.ellipse(x + 0.35, y + 0.7, R * 0.95, R * 0.8, 0, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(0,0,0,.34)'; ctx.fill()

    ctx.save()
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip()
    ctx.fillStyle = i === 0 ? '#f7f5f0' : COLOR[i]
    ctx.fillRect(x - R, y - R, R * 2, R * 2)
    if (i >= 9) {
      ctx.fillStyle = '#f7f5f0'
      ctx.fillRect(x - R, y - R, R * 2, R * 0.55)
      ctx.fillRect(x - R, y + R * 0.45, R * 2, R * 0.55)
    }
    // Volumen: oscuro abajo a la derecha, luz arriba a la izquierda
    const vol = ctx.createRadialGradient(x - R * 0.3, y - R * 0.35, R * 0.1, x + R * 0.2, y + R * 0.3, R * 1.5)
    vol.addColorStop(0, 'rgba(255,255,255,.34)')
    vol.addColorStop(0.45, 'rgba(255,255,255,0)')
    vol.addColorStop(1, 'rgba(0,0,0,.45)')
    ctx.fillStyle = vol
    ctx.fillRect(x - R, y - R, R * 2, R * 2)
    ctx.restore()

    if (i > 0) {
      ctx.beginPath(); ctx.arc(x, y, R * 0.45, 0, Math.PI * 2)
      ctx.fillStyle = '#f7f5f0'; ctx.fill()
      ctx.fillStyle = '#15151c'
      ctx.font = `bold ${R * (i >= 10 ? 0.58 : 0.7)}px system-ui`
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      ctx.fillText(String(i), x, y + 0.12)
    }
    // Reflejo especular
    ctx.beginPath(); ctx.ellipse(x - R * 0.34, y - R * 0.42, R * 0.3, R * 0.2, -0.6, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255,255,255,.78)'; ctx.fill()
  }

  useEffect(() => { pintar() }) // eslint-disable-line

  /** Convierte un toque en coordenadas de la mesa. */
  const enMesa = (e: React.PointerEvent) => {
    const c = lienzo.current!
    const caja = c.getBoundingClientRect()
    return { x: ((e.clientX - caja.left) / caja.width) * MESA.w, y: ((e.clientY - caja.top) / caja.height) * MESA.h }
  }

  const colocarBlanca = (p: { x: number; y: number }) => {
    const sitio = hueco(bolas.current, p.x, p.y)
    const blanca = bolas.current.find((b) => b.i === 0)!
    blanca.x = sitio.x; blanca.y = sitio.y; blanca.dentro = false
    pintar()
  }

  const ultimoAviso = useRef(0)
  function apuntarA(p: { x: number; y: number }) {
    const blanca = bolas.current.find((b) => b.i === 0)!
    const ang = Math.atan2(p.y - blanca.y, p.x - blanca.x)
    setMira({ ang })
    const ahora = performance.now()
    if (ahora - ultimoAviso.current > 90) { ultimoAviso.current = ahora; r.emit('mira', { ang, fuerza }) }
  }

  function onDown(e: React.PointerEvent) {
    if (!esMio || rodando.current || terminado) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = enMesa(e)
    if (st.mano) { colocarBlanca(p); return }
    apuntarA(p)
  }
  function onMove(e: React.PointerEvent) {
    if (!esMio || rodando.current || terminado) return
    const p = enMesa(e)
    if (st.mano) { colocarBlanca(p); return }
    if (e.buttons || e.pointerType === 'touch') apuntarA(p)
  }
  function onUp() {
    if (!esMio || rodando.current || terminado) return
    if (st.mano) { void g.set((x) => ({ ...x, mano: false, bolas: empaquetar(bolas.current) })); return }
  }

  /** Suelta el deslizador de fuerza: eso es tirar. */
  function soltarFuerza() {
    if (!esMio || rodando.current || terminado || st.mano || !mira) { setFuerza(0); return }
    if (fuerza < 0.05) { setFuerza(0); return }
    const v = FUERZA_MIN + fuerza * (FUERZA_MAX - FUERZA_MIN)
    const vx = Math.cos(mira.ang) * v, vy = Math.sin(mira.ang) * v
    const n = (st.tiro ?? 0) + 1
    setFuerza(0); setMira(null)
    r.emit('mira', { fin: true })
    // Se manda la intención. El otro teléfono simula lo mismo por su cuenta.
    vistoDisparo.current = n
    simulado.current = n
    void g.set((x) => ({ ...x, disparo: { n, vx, vy, ex: efecto.x, ey: efecto.y, por: g.me }, aviso: '' }))
    correr(vx, vy, efecto.x, efecto.y, true)
  }

  /** Simula y anima la tirada. Solo el que tiró escribe el resultado. */
  function correr(vx: number, vy: number, ex: number, ey: number, mia: boolean) {
    const blanca = bolas.current.find((b) => b.i === 0)
    if (!blanca) return
    blanca.vx = vx; blanca.vy = vy; blanca.ex = ex; blanca.ey = ey
    rodando.current = true
    feel.tap()
    const ev: Suceso = { metidas: [], primera: null, tocoBanda: false }
    let n = 0
    const tic = () => {
      for (let k = 0; k < 2 && !quietas(bolas.current); k++) { paso(bolas.current, ev); n++ }
      pintar()
      if (!quietas(bolas.current) && n < 3000) { requestAnimationFrame(tic); return }
      rodando.current = false
      anunciar(ev)
      if (mia) { resolver(ev); return }
      // El que mira ha simulado lo mismo. La mesa buena es la que guarda quien
      // tiró: en cuanto llegue (tiro alcanza a la tirada) el efecto de arriba la
      // adopta, y así un desvío de coma flotante entre dos navegadores nunca
      // deja las dos mesas distintas.
      pintar()
      repinta((n) => n + 1)
    }
    requestAnimationFrame(tic)
  }

  /** El cartelito corto de lo que acaba de pasar. */
  function anunciar(ev: Suceso) {
    const metidas = ev.metidas.filter((i) => i !== 0)
    let t = ''
    if (ev.metidas.includes(8)) t = 'La negra'
    else if (ev.metidas.includes(0)) t = 'Blanca dentro'
    else if (metidas.length > 1) t = `${metidas.length} de golpe`
    else if (metidas.length === 1) t = `La ${metidas[0]}`
    if (!t) return
    setBanner(t)
    setTimeout(() => setBanner(''), 1400)
  }

  /** Las reglas del ocho, después de que todo se pare. */
  function resolver(ev: Suceso) {
    const yo = g.me, otro = g.you
    const metidas = ev.metidas
    const blancaDentro = metidas.includes(0)
    const negraDentro = metidas.includes(8)
    const mios = metidas.filter((i) => i !== 0 && i !== 8)

    let nuevos: Grupos = { ...grupos }
    // Mesa abierta: el primer color metido reparte los grupos
    if (!nuevos[yo] && mios.length && !negraDentro) {
      const gr = grupoDe(mios[0])!
      nuevos = { [yo]: gr, [otro]: gr === 'lisas' ? 'rayadas' : 'lisas' } as Grupos
    }
    const miG = nuevos[yo]
    const quedanMias = bolas.current.filter((b) => !b.dentro && miG && grupoDe(b.i) === miG).length

    // Faltas
    let falta = ''
    if (blancaDentro) falta = 'La blanca se fue dentro'
    else if (ev.primera === null) falta = 'No tocaste ninguna bola'
    else if (miG && grupoDe(ev.primera) !== miG && ev.primera !== 8) falta = 'Tocaste primero una que no es tuya'
    else if (!metidas.length && !ev.tocoBanda) falta = 'Ni metiste ni llegaste a banda'

    if (negraDentro) {
      const gano = !!miG && quedanMias === 0 && !blancaDentro
      const ganador = gano ? yo : otro
      feel[gano ? 'win' : 'fail']()
      void g.set((x) => ({ ...x, bolas: empaquetar(bolas.current), grupos: nuevos, ganador, tiro: (x.tiro ?? 0) + 1,
        aviso: gano ? '' : blancaDentro ? 'La negra y la blanca a la vez' : 'La negra, antes de tiempo' }))
      g.award('ganada', ganador, 25)
      g.award('jugada', ganador === yo ? otro : yo, 5)
      void g.finish(`${g.names[ganador]} ganó al billar`)
      return
    }

    const sigo = !falta && mios.some((i) => !miG || grupoDe(i) === miG)
    if (mios.length) feel.ok()
    if (falta) feel.fail()
    void g.set((x) => ({
      ...x,
      bolas: empaquetar(bolas.current),
      grupos: nuevos,
      turno: sigo ? yo : otro,
      mano: !!falta,
      aviso: falta,
      tiro: (x.tiro ?? 0) + 1,
    }))
  }

  if (g.s.status === 'done') {
    return <Done g={g}><Score g={g} points={{ 1: st.ganador === 1 ? 1 : 0, 2: st.ganador === 2 ? 1 : 0 }} title="Billar" /></Done>
  }

  const metidasDe = (grupo: 'lisas' | 'rayadas') =>
    bolas.current.filter((b) => b.dentro && grupoDe(b.i) === grupo).map((b) => b.i)

  return (
    <div className="grid gap-2.5">
      <Card className="flex items-stretch gap-2 py-2">
        <Jugador g={g} slot={1} grupos={grupos} turno={turno} metidas={metidasDe} queda={queda} terminado={terminado} />
        <div className="w-px bg-line" />
        <Jugador g={g} slot={2} grupos={grupos} turno={turno} metidas={metidasDe} queda={queda} terminado={terminado} />
      </Card>

      <div className="relative mx-auto w-full max-w-[min(100%,calc(60vh*0.51))]">
        <canvas
          ref={lienzo}
          width={MESA.w * 9}
          height={MESA.h * 9}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          className="block w-full touch-none rounded-[18px] border-[6px] shadow-[0_10px_30px_rgba(0,0,0,.45)]"
          style={{ aspectRatio: `${MESA.w} / ${MESA.h}`, borderColor: pano.marco }}
        />

        {!!banner && (
          <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center">
            <span className="rounded-full bg-black/70 px-4 py-1.5 text-sm font-semibold text-white backdrop-blur">{banner}</span>
          </div>
        )}

        {!esMio && !terminado && suMira && (
          <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2">
            <span className="rounded-full bg-black/55 px-3 py-1 text-xs text-white/85 backdrop-blur">Apuntando…</span>
          </div>
        )}

        {esMio && !st.mano && !terminado && (
          <>
            <Efecto valor={efecto} set={setEfecto} />
            <Fuerza valor={fuerza} set={setFuerza} soltar={soltarFuerza} listo={!!mira} />
          </>
        )}
      </div>

      <div className="grid gap-1 text-center text-sm">
        {!!st.aviso && !terminado && <p className="text-bad">{st.aviso}</p>}
        <p className="min-h-6">
          {terminado ? <span className="font-semibold text-accent">Ganó {g.names[st.ganador as Slot]}</span>
            : st.mano && esMio ? <span className="text-soft">Toca donde quieras poner la blanca y suelta</span>
            : esMio ? <span className="text-soft">{miGrupo ? `Vas con las ${miGrupo}. ` : 'Mesa abierta. '}Arrastra para apuntar y baja la barra para tirar</span>
            : st.mano ? <span className="text-soft">{g.youName} coloca la blanca</span>
            : <span className="text-soft">Le toca a {g.youName}</span>}
        </p>
        {!terminado && <Panos actual={st.pano ?? 'medianoche'} set={(p) => void g.set((x) => ({ ...x, pano: p }))} />}
      </div>
    </div>
  )
}

/** Mitad del marcador: avatar, nombre, reloj de tiro y riel de bolas. */
function Jugador({ g, slot, grupos, turno, metidas, queda, terminado }: {
  g: Game; slot: Slot; grupos: Grupos; turno: Slot
  metidas: (gr: 'lisas' | 'rayadas') => number[]; queda: number; terminado: boolean
}) {
  const gr = grupos[slot]
  const activo = turno === slot && !terminado
  const dentro = gr ? metidas(gr) : []
  const pendientes = Math.max(0, 7 - dentro.length)
  const urgente = activo && queda <= 8

  return (
    <div className={'flex flex-1 items-center gap-2 rounded-xl px-1.5 py-1 transition-colors ' + (activo ? 'bg-accent/12' : '')}>
      <div className="relative shrink-0">
        <Orb slot={slot} name={g.names[slot]} size={34} dim={!activo} />
        {activo && (
          <svg viewBox="0 0 40 40" className="pointer-events-none absolute -inset-[3px] size-[40px] -rotate-90">
            <circle cx="20" cy="20" r="18" fill="none" strokeWidth="2.5" className="stroke-line" />
            <circle
              cx="20" cy="20" r="18" fill="none" strokeWidth="2.5" strokeLinecap="round"
              className={urgente ? 'stroke-bad' : 'stroke-accent'}
              strokeDasharray={113} strokeDashoffset={113 * (1 - queda / 35)}
              style={{ transition: 'stroke-dashoffset 1s linear' }}
            />
          </svg>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium leading-tight">{slot === g.me ? 'Tú' : g.names[slot]}</p>
        <div className="mt-0.5 flex items-center gap-[3px]" aria-label={gr ? `va con las ${gr}` : 'sin grupo'}>
          {gr ? (
            <>
              {Array.from({ length: 7 }, (_, k) => {
                const hecha = k < dentro.length
                return (
                  <span
                    key={k}
                    className={'size-[9px] rounded-full border ' + (hecha ? 'border-transparent' : 'border-line')}
                    style={hecha ? { background: 'currentColor', color: gr === 'lisas' ? '#f2c230' : '#2f6fd0' } : undefined}
                  />
                )
              })}
              <span className="ml-1 text-[10px] text-soft">{pendientes || '8'}</span>
            </>
          ) : (
            <span className="text-[11px] text-soft">sin grupo</span>
          )}
        </div>
      </div>
    </div>
  )
}

/** La bola blanca pequeña para elegir dónde se golpea. */
function Efecto({ valor, set }: { valor: { x: number; y: number }; set: (v: { x: number; y: number }) => void }) {
  const caja = useRef<HTMLDivElement>(null)
  const tocar = (e: React.PointerEvent) => {
    const c = caja.current!.getBoundingClientRect()
    let x = ((e.clientX - c.left) / c.width) * 2 - 1
    let y = ((e.clientY - c.top) / c.height) * 2 - 1
    const d = Math.hypot(x, y)
    if (d > 1) { x /= d; y /= d }
    set({ x: Math.round(x * 100) / 100, y: Math.round(-y * 100) / 100 })
  }
  return (
    <div
      ref={caja}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); tocar(e) }}
      onPointerMove={(e) => { if (e.buttons || e.pointerType === 'touch') tocar(e) }}
      onDoubleClick={() => set({ x: 0, y: 0 })}
      className="absolute bottom-2 left-2 size-11 touch-none rounded-full border border-white/30 shadow-lg"
      style={{ background: 'radial-gradient(circle at 34% 30%, #ffffff 0%, #ebe7dd 48%, #b9b3a6 100%)' }}
      aria-label="Efecto"
      title="Dónde golpear la blanca"
    >
      <span className="absolute left-1/2 top-[18%] h-[64%] w-px -translate-x-1/2 bg-black/15" />
      <span className="absolute top-1/2 left-[18%] h-px w-[64%] -translate-y-1/2 bg-black/15" />
      <span
        className="absolute size-3 rounded-full bg-accent shadow-[0_0_0_1.5px_rgba(255,255,255,.9)]"
        style={{ left: `calc(50% + ${valor.x * 30}% - 6px)`, top: `calc(50% - ${valor.y * 30}% - 6px)` }}
      />
    </div>
  )
}

/** Deslizador de fuerza: se baja para cargar y se suelta para tirar. */
function Fuerza({ valor, set, soltar, listo }: {
  valor: number; set: (v: number) => void; soltar: () => void; listo: boolean
}) {
  const caja = useRef<HTMLDivElement>(null)
  const tocar = (e: React.PointerEvent) => {
    const c = caja.current!.getBoundingClientRect()
    set(Math.max(0, Math.min(1, (e.clientY - c.top) / c.height)))
  }
  return (
    <div
      ref={caja}
      onPointerDown={(e) => { if (!listo) return; e.currentTarget.setPointerCapture(e.pointerId); tocar(e) }}
      onPointerMove={(e) => { if (!listo) return; if (e.buttons || e.pointerType === 'touch') tocar(e) }}
      onPointerUp={soltar}
      onPointerCancel={() => set(0)}
      aria-label="Fuerza"
      className={'absolute right-2 top-1/2 h-[46%] w-10 -translate-y-1/2 touch-none overflow-hidden rounded-full border backdrop-blur transition-opacity '
        + (listo ? 'border-white/30 bg-black/40' : 'border-white/10 bg-black/25 opacity-40')}
    >
      <div
        className="absolute inset-x-0 top-0 bg-gradient-to-b from-accent to-bad transition-[height] duration-75"
        style={{ height: `${valor * 100}%` }}
      />
      {/* marcas cada 25% para medir el golpe de un vistazo */}
      {[25, 50, 75].map((m) => (
        <span key={m} className="absolute inset-x-1.5 h-px bg-white/20" style={{ top: `${m}%` }} />
      ))}
      <span className="absolute inset-x-0 bottom-1.5 text-center text-[11px] font-bold tabular-nums text-white drop-shadow">
        {listo ? (valor > 0.04 ? Math.round(valor * 100) : '↓') : '—'}
      </span>
    </div>
  )
}

/** Los tres paños. */
function Panos({ actual, set }: { actual: Pano; set: (p: Pano) => void }) {
  return (
    <div className="flex items-center justify-center gap-1.5 pt-0.5">
      {(Object.keys(PANOS) as Pano[]).map((k) => (
        <button
          key={k}
          onClick={() => set(k)}
          className={'size-5 rounded-full border-2 transition ' + (actual === k ? 'border-accent scale-110' : 'border-line')}
          style={{ background: PANOS[k].pano }}
          aria-label={PANOS[k].nombre}
        />
      ))}
    </div>
  )
}
