/**
 * Física del billar: bolas, bandas y troneras.
 *
 * Todo pasa en una mesa de 100 × 196 unidades. Es determinista y no depende de
 * React ni del navegador, así que se puede probar sola y los dos teléfonos
 * llegan al mismo resultado con la misma tirada.
 */

export const MESA = { w: 100, h: 196 }
export const R = 2.55
export const TRONERA = 4.3
/** Centro de las seis troneras. */
export const TRONERAS: [number, number][] = [
  [0, 0], [MESA.w, 0],
  [0, MESA.h / 2], [MESA.w, MESA.h / 2],
  [0, MESA.h], [MESA.w, MESA.h],
]

export interface Bola {
  /** 0 es la blanca; 1 a 7 lisas; 8 la negra; 9 a 15 rayadas. */
  i: number
  x: number; y: number
  vx: number; vy: number
  dentro: boolean
  /** Solo la blanca: efecto pendiente de aplicar. ex lateral, ey corrida/retroceso. */
  ex?: number; ey?: number
}

// ROCE vive ahora en ROCE_N, escrito a mano para que no dependa de Math.pow
const PARADO = 0.035        // por debajo de esto la bola se considera quieta
const BANDA = 0.86          // cuánto conserva al rebotar en la banda
const CHOQUE = 0.96         // cuánto conserva en un choque entre bolas
export const PASO = 1 / 120 // segundos por paso de simulación

/**
 * Math.hypot y Math.pow no están obligados por la norma a dar el mismo bit en
 * todos los navegadores, y aquí eso importa: los dos teléfonos simulan la misma
 * tirada por su cuenta y tienen que llegar al mismo sitio exactamente. Math.sqrt
 * sí está obligado (IEEE 754), así que la raíz se hace a mano y las potencias
 * del rozamiento van escritas como constantes.
 */
const raiz = (x: number, y: number) => Math.sqrt(x * x + y * y)

/** ROCE^(1/n) para n de 1 a 16, calculado una vez y escrito a mano. */
const ROCE_N = [
  0.99150000000000005,
  0.99574093016205778,
  0.99715860076377294,
  0.99786819278001726,
  0.99829419034546507,
  0.99857828975187168,
  0.99878126739820106,
  0.99893352770843435,
  0.99905196844144051,
  0.99914673113885788,
  0.99922427094054211,
  0.99928889203866955,
  0.99934357469355306,
  0.99939044792223275,
  0.99943107316546165,
  0.99946662160796262,
]

/** Cuánto empuja el efecto, como fracción de la velocidad que llevaba. */
const EFECTO_CORRIDA = 0.55   // arriba/abajo, al chocar con otra bola
const EFECTO_LADO = 0.30      // lateral, al rebotar en banda
const EFECTO_ROCE = 0.985     // el efecto se va perdiendo

export const esLisa = (i: number) => i >= 1 && i <= 7
export const esRayada = (i: number) => i >= 9 && i <= 15
export const grupoDe = (i: number): 'lisas' | 'rayadas' | null => (esLisa(i) ? 'lisas' : esRayada(i) ? 'rayadas' : null)

/** Colocación inicial: blanca abajo y el triángulo arriba, con la negra en medio. */
export function colocar(semilla: number): Bola[] {
  let t = semilla >>> 0
  const rnd = () => { t = (t + 0x6d2b79f5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296 }

  // 1 lisa arriba, la negra en el centro, una de cada grupo en las esquinas de atrás
  const lisas = [1, 2, 3, 4, 5, 6, 7], rayadas = [9, 10, 11, 12, 13, 14, 15]
  for (const lista of [lisas, rayadas]) for (let i = lista.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [lista[i], lista[j]] = [lista[j], lista[i]] }
  const resto = [lisas.pop()!, rayadas.pop()!]            // las dos esquinas de la última fila
  const mezcla = [...lisas, ...rayadas]
  for (let i = mezcla.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [mezcla[i], mezcla[j]] = [mezcla[j], mezcla[i]] }

  const orden: number[] = []
  let k = 0
  for (let fila = 0; fila < 5; fila++) for (let p = 0; p <= fila; p++) {
    if (fila === 2 && p === 1) orden.push(8)
    else if (fila === 4 && p === 0) orden.push(resto[0])
    else if (fila === 4 && p === 4) orden.push(resto[1])
    else orden.push(mezcla[k++])
  }

  const bolas: Bola[] = [{ i: 0, x: MESA.w / 2, y: MESA.h * 0.76, vx: 0, vy: 0, dentro: false }]
  const apice = MESA.h * 0.28, sep = R * 2 + 0.06
  let n = 0
  for (let fila = 0; fila < 5; fila++) for (let p = 0; p <= fila; p++) {
    bolas.push({
      i: orden[n++],
      x: MESA.w / 2 + (p - fila / 2) * sep,
      y: apice - fila * sep * 0.866,
      vx: 0, vy: 0, dentro: false,
    })
  }
  return bolas
}

export const quietas = (bolas: Bola[]) => bolas.every((b) => b.dentro || (b.vx === 0 && b.vy === 0))

/** Qué pasó durante una tirada; lo necesitan las reglas. */
export interface Suceso { metidas: number[]; primera: number | null; tocoBanda: boolean }

/**
 * Un paso de simulación. Devuelve lo ocurrido para que las reglas lo lean.
 * Las colisiones se resuelven con impulso central: es lo que hace que el billar
 * se sienta bien sin meter rotación ni efecto.
 *
 * Si alguna bola va deprisa el paso se parte en trozos, porque avanzando de
 * golpe más que su propio radio dos bolas se atravesarían sin tocarse.
 */
export function paso(bolas: Bola[], ev: Suceso): void {
  let vmax = 0
  for (const b of bolas) if (!b.dentro) vmax = Math.max(vmax, raiz(b.vx, b.vy))
  const trozos = Math.max(1, Math.min(16, Math.ceil((vmax * PASO * 60) / (R * 0.5))))
  const roce = ROCE_N[trozos - 1]
  for (let t = 0; t < trozos; t++) subpaso(bolas, ev, 1 / trozos, roce)
}

function subpaso(bolas: Bola[], ev: Suceso, parte: number, roce: number): void {
  for (const b of bolas) {
    if (b.dentro) continue
    b.x += b.vx * PASO * 60 * parte
    b.y += b.vy * PASO * 60 * parte
    b.vx *= roce; b.vy *= roce
    if (b.i === 0) { if (b.ex) b.ex *= EFECTO_ROCE; if (b.ey) b.ey *= EFECTO_ROCE }
    if (raiz(b.vx, b.vy) < PARADO) { b.vx = 0; b.vy = 0; b.ex = 0; b.ey = 0 }
  }

  // Troneras
  for (const b of bolas) {
    if (b.dentro) continue
    for (const [px, py] of TRONERAS) {
      if (raiz(b.x - px, b.y - py) < TRONERA) {
        b.dentro = true; b.vx = 0; b.vy = 0
        ev.metidas.push(b.i)
        break
      }
    }
  }

  // Bandas
  for (const b of bolas) {
    if (b.dentro) continue
    const lado = b.i === 0 ? (b.ex || 0) : 0
    if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx) * BANDA; b.vy += lado * Math.abs(b.vx) * EFECTO_LADO; ev.tocoBanda = true; b.ex = lado * 0.5 }
    else if (b.x > MESA.w - R) { b.x = MESA.w - R; b.vx = -Math.abs(b.vx) * BANDA; b.vy -= lado * Math.abs(b.vx) * EFECTO_LADO; ev.tocoBanda = true; b.ex = lado * 0.5 }
    if (b.y < R) { b.y = R; b.vy = Math.abs(b.vy) * BANDA; b.vx -= lado * Math.abs(b.vy) * EFECTO_LADO; ev.tocoBanda = true; b.ex = lado * 0.5 }
    else if (b.y > MESA.h - R) { b.y = MESA.h - R; b.vy = -Math.abs(b.vy) * BANDA; b.vx += lado * Math.abs(b.vy) * EFECTO_LADO; ev.tocoBanda = true; b.ex = lado * 0.5 }
  }

  // Choques
  for (let a = 0; a < bolas.length; a++) {
    const A = bolas[a]
    if (A.dentro) continue
    for (let c = a + 1; c < bolas.length; c++) {
      const B = bolas[c]
      if (B.dentro) continue
      let dx = B.x - A.x, dy = B.y - A.y
      let d = raiz(dx, dy)
      if (d >= R * 2 || d === 0) continue

      const nx = dx / d, ny = dy / d
      // Separarlas para que no se queden pegadas
      const solape = R * 2 - d
      A.x -= nx * solape / 2; A.y -= ny * solape / 2
      B.x += nx * solape / 2; B.y += ny * solape / 2

      const rel = (B.vx - A.vx) * nx + (B.vy - A.vy) * ny
      if (rel > 0) continue

      // la blanca guarda por dónde venía: el efecto empuja en esa dirección
      const blanca = A.i === 0 ? A : B.i === 0 ? B : null
      let ddx = 0, ddy = 0, vel = 0
      if (blanca && blanca.ey) {
        vel = raiz(blanca.vx, blanca.vy)
        if (vel > 0) { ddx = blanca.vx / vel; ddy = blanca.vy / vel }
      }

      const j = -(1 + CHOQUE) * rel / 2
      A.vx -= j * nx; A.vy -= j * ny
      B.vx += j * nx; B.vy += j * ny

      if (blanca && blanca.ey && vel > 0) {
        const e = blanca.ey * vel * EFECTO_CORRIDA
        blanca.vx += ddx * e; blanca.vy += ddy * e
        blanca.ey = 0
      }

      if (ev.primera === null && (A.i === 0 || B.i === 0)) ev.primera = A.i === 0 ? B.i : A.i
    }
  }
}

/** Simula la tirada entera. Devuelve los fotogramas para poder verla. */
export function tirada(bolas: Bola[], vx: number, vy: number, ex = 0, ey = 0, maxPasos = 3000) {
  const copia = bolas.map((b) => ({ ...b }))
  const blanca = copia.find((b) => b.i === 0)!
  blanca.dentro = false
  blanca.vx = vx
  blanca.vy = vy
  blanca.ex = ex
  blanca.ey = ey

  const ev: Suceso = { metidas: [], primera: null, tocoBanda: false }
  const fotogramas: number[][] = []
  for (let n = 0; n < maxPasos && !quietas(copia); n++) {
    paso(copia, ev)
    if (n % 2 === 0) fotogramas.push(copia.flatMap((b) => [Math.round(b.x * 10) / 10, Math.round(b.y * 10) / 10, b.dentro ? 1 : 0]))
  }
  return { bolas: copia, ev, fotogramas }
}

/** Dónde para la blanca si se tira ahí: para dibujar la línea de puntería. */
export function apuntar(bolas: Bola[], angulo: number): { x: number; y: number; golpea: number | null } {
  const blanca = bolas.find((b) => b.i === 0)!
  const dx = Math.cos(angulo), dy = Math.sin(angulo)
  let mejor = Infinity, golpea: number | null = null
  for (const b of bolas) {
    if (b.dentro || b.i === 0) continue
    const ox = b.x - blanca.x, oy = b.y - blanca.y
    const proy = ox * dx + oy * dy
    if (proy <= 0) continue
    const perp2 = ox * ox + oy * oy - proy * proy
    const rr = (R * 2) ** 2
    if (perp2 > rr) continue
    const t = proy - Math.sqrt(rr - perp2)
    if (t < mejor) { mejor = t; golpea = b.i }
  }
  let t = mejor
  if (!isFinite(t)) {
    // Hasta la banda
    t = Infinity
    if (dx > 0) t = Math.min(t, (MESA.w - R - blanca.x) / dx)
    if (dx < 0) t = Math.min(t, (R - blanca.x) / dx)
    if (dy > 0) t = Math.min(t, (MESA.h - R - blanca.y) / dy)
    if (dy < 0) t = Math.min(t, (R - blanca.y) / dy)
  }
  return { x: blanca.x + dx * t, y: blanca.y + dy * t, golpea }
}

/** Un hueco libre para colocar la blanca después de una falta. */
export function hueco(bolas: Bola[], x: number, y: number): { x: number; y: number } {
  let px = Math.min(MESA.w - R, Math.max(R, x)), py = Math.min(MESA.h - R, Math.max(R, y))
  for (let intento = 0; intento < 60; intento++) {
    let choca = false
    for (const b of bolas) {
      if (b.dentro || b.i === 0) continue
      const d = Math.sqrt((b.x - px) * (b.x - px) + (b.y - py) * (b.y - py))
      if (d < R * 2.1) { px += ((px - b.x) / (d || 1)) * (R * 2.2 - d); py += ((py - b.y) / (d || 1)) * (R * 2.2 - d); choca = true }
    }
    px = Math.min(MESA.w - R, Math.max(R, px)); py = Math.min(MESA.h - R, Math.max(R, py))
    if (!choca) break
  }
  return { x: px, y: py }
}
