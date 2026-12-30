/**
 * Prueba de la física del billar.
 *
 * Comprueba tres cosas:
 *   1. Que ninguna tirada rompe la mesa (bolas fuera, bolas pegadas, tiradas
 *      que no paran nunca).
 *   2. Que la simulación es DETERMINISTA: la misma tirada da exactamente el
 *      mismo resultado, bit a bit. De eso depende que los dos teléfonos puedan
 *      simular por su cuenta mandando solo la intención.
 *   3. Que en el bucle de simulación no queda ninguna función de Math cuya
 *      precisión la norma deja al navegador (hypot, pow, cos, sin, atan2).
 *      Math.sqrt sí está obligado a ser exacto, por eso se usa esa.
 *
 *   node tests/fisica-billar.mjs
 */
import { build } from 'esbuild'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const aqui = dirname(fileURLToPath(import.meta.url))
const fuente = join(aqui, '..', 'src', 'activities', 'pool-fisica.ts')

const { outputFiles } = await build({
  entryPoints: [fuente], bundle: true, write: false, format: 'esm', target: 'es2022',
})
const mod = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64'))
const { colocar, tirada, MESA, R, quietas } = mod

let bien = 0, mal = 0
const ok = (c, t) => { if (c) { bien++ } else { mal++; console.log('  FALLA ', t) } }

// ---------------------------------------------------------------- 3. estático
const texto = readFileSync(fuente, 'utf8')
const bucle = texto.slice(texto.indexOf('export function paso'), texto.indexOf('export function tirada'))
for (const f of ['Math.hypot', 'Math.pow', 'Math.cos', 'Math.sin', 'Math.atan2', 'Math.random']) {
  ok(!bucle.includes(f), `el bucle de simulación no usa ${f} (la norma no fija su precisión)`)
}

// ------------------------------------------------------- 1. tiradas sin romper
const SEMILLAS = 60, ANGULOS = 10, FUERZAS = 4
let fuera = 0, pegadas = 0, eternas = 0, total = 0, masLargo = 0

for (let s = 0; s < SEMILLAS; s++) {
  const inicio = colocar(1000 + s)
  for (let a = 0; a < ANGULOS; a++) {
    for (let f = 0; f < FUERZAS; f++) {
      const ang = (a / ANGULOS) * Math.PI * 2
      const fuerza = 2.5 + f * 2.2
      const ex = ((a % 3) - 1) * 0.8          // con efecto lateral
      const ey = ((f % 3) - 1) * 0.9          // y con corrida / retroceso
      const r = tirada(inicio, Math.cos(ang) * fuerza, Math.sin(ang) * fuerza, ex, ey)
      total++
      if (!quietas(r.bolas)) eternas++
      masLargo = Math.max(masLargo, r.fotogramas.length * 2 / 120)
      for (const b of r.bolas) {
        if (b.dentro) continue
        if (b.x < R - 0.01 || b.x > MESA.w - R + 0.01 || b.y < R - 0.01 || b.y > MESA.h - R + 0.01) fuera++
      }
      for (let i = 0; i < r.bolas.length; i++) for (let j = i + 1; j < r.bolas.length; j++) {
        const A = r.bolas[i], B = r.bolas[j]
        if (A.dentro || B.dentro) continue
        if (Math.sqrt((A.x - B.x) ** 2 + (A.y - B.y) ** 2) < R * 2 - 0.05) pegadas++
      }
    }
  }
}
ok(fuera === 0, `ninguna bola se sale de la mesa (se salieron ${fuera})`)
ok(pegadas === 0, `ninguna pareja de bolas queda solapada (${pegadas})`)
ok(eternas === 0, `todas las tiradas acaban parándose (${eternas} no pararon)`)
ok(masLargo < 12, `la tirada más larga dura menos de 12 s (dura ${masLargo.toFixed(1)} s)`)

// ---------------------------------------------------------- 2. determinismo
const base = colocar(7)
const huella = (r) => r.bolas.map((b) => `${b.i}:${b.x}:${b.y}:${b.dentro ? 1 : 0}`).join('|')

let iguales = 0
for (let n = 0; n < 40; n++) {
  const ang = (n / 40) * Math.PI * 2, fuerza = 3 + (n % 5) * 1.7
  const vx = Math.cos(ang) * fuerza, vy = Math.sin(ang) * fuerza
  const ex = ((n % 3) - 1) * 0.7, ey = ((n % 4) - 1.5) * 0.6
  const a = tirada(base, vx, vy, ex, ey)
  const b = tirada(base, vx, vy, ex, ey)
  if (huella(a) === huella(b)) iguales++
}
ok(iguales === 40, `la misma tirada da el mismo resultado exacto (${iguales}/40)`)

// y que la tirada no toca el estado de partida, solo devuelve uno nuevo
const antes = huella({ bolas: base })
tirada(base, 6, 6, 0.5, 0.5)
ok(huella({ bolas: base }) === antes, 'simular una tirada no modifica las bolas de partida')

// encadenar tiradas desde el resultado anterior también es reproducible
const cadena = (veces) => {
  let b = base
  for (let n = 0; n < veces; n++) {
    const ang = n * 1.1, f = 4 + (n % 3)
    b = tirada(b, Math.cos(ang) * f, Math.sin(ang) * f, 0, 0).bolas
  }
  return huella({ bolas: b })
}
ok(cadena(6) === cadena(6), 'una secuencia de tiradas encadenadas se reproduce igual')

console.log('')
console.log(`${total} tiradas simuladas`)
console.log(`${bien} bien, ${mal} mal`)
process.exit(mal ? 1 : 0)
