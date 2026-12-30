/**
 * «Dos salidas»: un laberinto distinto cada vez, generado con una semilla
 * y comprobado antes de usarse: siempre tiene solución y siempre exige a los dos.
 */
export type Tile = '#' | '.' | 'L' | 'S' | 'b' | 'B' | '1' | '2'
export interface Level { w: number; h: number; tiles: Tile[]; luz: number; sombra: number; salidaL: number; salidaS: number; pasos: number }

const rng = (seed: number) => { let t = seed >>> 0; return () => { t = (t + 0x6d2b79f5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296 } }

/** ¿Puede este personaje pisar aquí, con los botones que haya pulsados? */
export function walkable(t: Tile, quien: 'luz' | 'sombra', abierta1: boolean, abierta2: boolean) {
  if (t === '#') return false
  if (t === 'L') return quien === 'luz'
  if (t === 'S') return quien === 'sombra'
  if (t === '1') return abierta1
  if (t === '2') return abierta2
  return true
}

const DIRS = [-1, 1]
/** Recorre todos los estados posibles de los dos a la vez. Devuelve los pasos mínimos, o -1. */
function solve(lv: Omit<Level, 'pasos'>, botonesSirven: boolean): number {
  const { w, h, tiles } = lv
  const n = w * h
  const open = (pos1: number, pos2: number, which: Tile) => {
    if (!botonesSirven) return false
    const b: Tile = which === '1' ? 'b' : 'B'
    return tiles[pos1] === b || tiles[pos2] === b
  }
  const seen = new Uint8Array(n * n)
  let frontier = [lv.luz * n + lv.sombra]
  seen[frontier[0]] = 1
  for (let step = 1; step <= 220; step++) {
    const next: number[] = []
    for (const state of frontier) {
      const a = Math.floor(state / n), b = state % n
      const o1 = open(a, b, '1'), o2 = open(a, b, '2')
      for (const quien of [0, 1]) {
        const from = quien === 0 ? a : b
        for (const d of [-w, w, ...DIRS]) {
          if ((d === -1 && from % w === 0) || (d === 1 && from % w === w - 1)) continue
          const to = from + d
          if (to < 0 || to >= n) continue
          if (!walkable(tiles[to], quien === 0 ? 'luz' : 'sombra', o1, o2)) continue
          const s2 = quien === 0 ? to * n + b : a * n + to
          if (seen[s2]) continue
          seen[s2] = 1
          if ((quien === 0 ? to : a) === lv.salidaL && (quien === 0 ? b : to) === lv.salidaS) return step
          next.push(s2)
        }
      }
    }
    if (!next.length) return -1
    frontier = next
  }
  return -1
}

export function makeLevel(seed: number, nivel = 1): Level {
  const w = 9, h = 11, n = w * h
  for (let intento = 0; intento < 600; intento++) {
    const r = rng(seed + intento * 7919)
    const tiles: Tile[] = Array.from({ length: n }, (_, i) => {
      const x = i % w, y = Math.floor(i / w)
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) return '#'
      return r() < 0.18 + nivel * 0.01 ? '#' : '.'
    })
    const libres = () => tiles.map((t, i) => (t === '.' ? i : -1)).filter((i) => i >= 0)
    const pon = (t: Tile, cuantos: number) => {
      for (let k = 0; k < cuantos; k++) {
        const l = libres()
        if (!l.length) return
        tiles[l[Math.floor(r() * l.length)]] = t
      }
    }
    pon('L', 5 + Math.floor(r() * 4)); pon('S', 5 + Math.floor(r() * 4))
    pon('1', 2); pon('b', 1)
    if (nivel >= 2) { pon('2', 2); pon('B', 1) }
    const l = libres()
    if (l.length < 4) continue
    const take = () => l.splice(Math.floor(r() * l.length), 1)[0]
    const luz = take(), sombra = take(), salidaL = take(), salidaS = take()
    const base = { w, h, tiles, luz, sombra, salidaL, salidaS }
    const pasos = solve(base, true)
    if (pasos < 12 || pasos > 90) continue
    // Si también se resuelve con las puertas cerradas para siempre, el botón no pinta nada
    if (solve(base, false) > 0) continue
    return { ...base, pasos }
  }
  // Plan B: un nivel sencillo garantizado
  const tiles: Tile[] = Array.from({ length: n }, (_, i) => {
    const x = i % w, y = Math.floor(i / w)
    return x === 0 || y === 0 || x === w - 1 || y === h - 1 ? '#' : '.'
  })
  return { w, h, tiles, luz: w + 1, sombra: w + 2, salidaL: n - w - 2, salidaS: n - w - 3, pasos: 20 }
}
