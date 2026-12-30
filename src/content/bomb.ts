/**
 * La bomba: uno ve el artefacto, el otro tiene el manual.
 * Todo se genera con una semilla, así que los dos teléfonos ven exactamente lo mismo.
 */
export type Color = 'rojo' | 'azul' | 'amarillo' | 'blanco' | 'negro'
export const COLOR_HEX: Record<Color, string> = { rojo: '#e2566f', azul: '#7fa8ff', amarillo: '#ffc94d', blanco: '#f1eefb', negro: '#2b2545' }

export const SYMBOLS = ['ancla', 'campana', 'rayo', 'nube', 'corona', 'pluma', 'llama', 'fantasma', 'llave', 'hoja', 'luna', 'estrella'] as const
export type Symbol = (typeof SYMBOLS)[number]

export type Module =
  | { kind: 'cables'; wires: Color[] }
  | { kind: 'boton'; color: Color; word: string }
  | { kind: 'simbolos'; shown: Symbol[]; column: number }
  | { kind: 'palabras'; screen: string; options: string[] }

const rng = (seed: number) => { let t = seed >>> 0; return () => { t = (t + 0x6d2b79f5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296 } }
const pick = <T,>(r: () => number, a: readonly T[]) => a[Math.floor(r() * a.length)]

export const COLUMNS: Symbol[][] = [
  ['estrella', 'luna', 'rayo', 'llave', 'hoja', 'campana'],
  ['llama', 'ancla', 'corona', 'nube', 'fantasma', 'pluma'],
  ['llave', 'fantasma', 'estrella', 'campana', 'llama', 'nube'],
]
export const BUTTON_WORDS = ['DETENER', 'AHORA', 'ESPERA', 'LISTO']
export const SCREEN_WORDS: Record<string, string> = {
  CALMA: 'ROJO', PRISA: 'VERDE', QUIETO: 'AZUL', VAMOS: 'ROJO', SILENCIO: 'AZUL', GRITA: 'VERDE',
}

export function makeBomb(seed: number, count: number): Module[] {
  const r = rng(seed)
  const kinds: Module['kind'][] = ['cables', 'boton', 'simbolos', 'palabras']
  const out: Module[] = []
  const left = [...kinds]
  for (let i = 0; i < count; i++) {
    const kind = left.length ? left.splice(Math.floor(r() * left.length), 1)[0] : pick(r, kinds)
    if (kind === 'cables') {
      const n = 3 + Math.floor(r() * 4)
      out.push({ kind, wires: Array.from({ length: n }, () => pick(r, ['rojo', 'azul', 'amarillo', 'blanco', 'negro'] as Color[])) })
    } else if (kind === 'boton') {
      out.push({ kind, color: pick(r, ['rojo', 'azul', 'amarillo', 'blanco'] as Color[]), word: pick(r, BUTTON_WORDS) })
    } else if (kind === 'simbolos') {
      const column = Math.floor(r() * COLUMNS.length)
      const pool = [...COLUMNS[column]]
      const shown: Symbol[] = []
      for (let k = 0; k < 4; k++) shown.push(pool.splice(Math.floor(r() * pool.length), 1)[0])
      out.push({ kind, shown, column })
    } else {
      const screen = pick(r, Object.keys(SCREEN_WORDS))
      const right = SCREEN_WORDS[screen]
      const others = ['ROJO', 'VERDE', 'AZUL'].filter((x) => x !== right)
      const options = r() < 0.5 ? [right, ...others] : [others[0], right, others[1]]
      out.push({ kind, screen, options })
    }
  }
  return out
}

/** La respuesta correcta de cada módulo, calculada con las mismas reglas que dice el manual. */
export function solution(m: Module): { cut?: number; press?: 'tocar' | 'mantener'; digit?: number; order?: Symbol[]; option?: number } {
  if (m.kind === 'cables') {
    const w = m.wires, n = w.length, count = (c: Color) => w.filter((x) => x === c).length
    const lastOf = (c: Color) => w.lastIndexOf(c)
    if (n === 3) {
      if (count('rojo') === 0) return { cut: 1 }
      if (w[2] === 'blanco') return { cut: 2 }
      if (count('azul') > 1) return { cut: lastOf('azul') }
      return { cut: 2 }
    }
    if (n === 4) {
      if (count('rojo') > 1) return { cut: lastOf('rojo') }
      if (w[3] === 'amarillo' && count('rojo') === 0) return { cut: 0 }
      if (count('azul') === 1) return { cut: 0 }
      return { cut: 3 }
    }
    if (n === 5) {
      if (w[4] === 'negro') return { cut: 3 }
      if (count('rojo') === 1 && count('amarillo') > 1) return { cut: 0 }
      return { cut: 1 }
    }
    if (count('amarillo') === 0) return { cut: 2 }
    if (count('amarillo') === 1 && count('blanco') > 1) return { cut: 3 }
    return { cut: n - 1 }
  }
  if (m.kind === 'boton') {
    const hold = (m.word === 'DETENER' && m.color === 'azul') || (m.word === 'ESPERA' && m.color === 'rojo') || m.color === 'blanco'
    if (!hold) return { press: 'tocar' }
    return { press: 'mantener', digit: m.color === 'azul' ? 4 : m.color === 'rojo' ? 1 : 5 }
  }
  if (m.kind === 'simbolos') {
    const order = COLUMNS[m.column].filter((s) => m.shown.includes(s))
    return { order }
  }
  return { option: m.options.indexOf(SCREEN_WORDS[m.screen]) }
}
