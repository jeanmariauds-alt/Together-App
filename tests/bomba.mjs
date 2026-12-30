/**
 * La bomba: comprueba que toda bomba que se pueda generar se pueda desarmar.
 *
 * Lo que más importa aquí no es que el código no falle, sino que el manual y el
 * juego digan lo mismo. Como las reglas se escriben una sola vez y de ahí salen
 * las dos cosas, lo que se comprueba es que esa lista no tenga huecos: que para
 * cualquier bomba haya siempre una regla que se cumpla, que la respuesta caiga
 * dentro de lo que se puede pulsar, y que no haya reglas muertas que el manual
 * imprima y no se cumplan nunca.
 *
 *   node tests/bomba.mjs
 */
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const aqui = dirname(fileURLToPath(import.meta.url))
const { outputFiles } = await build({
  entryPoints: [join(aqui, '..', 'src', 'content', 'bomba.ts')],
  bundle: true, write: false, format: 'esm', target: 'es2022',
})
const B = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64'))

let bien = 0, mal = 0
const ok = (c, t) => { if (c) { bien++ } else { mal++; console.log('  FALLA ', t) } }

const SEMILLAS = 400
const usados = { cables: new Set(), boton: new Set(), interruptores: new Set() }
const vistos = new Map()
const variantes = new Map()
let cruzadoFuera = 0, cruzadoDoble = 0, problemas = 0

for (let s = 0; s < SEMILLAS; s++) {
  for (const nivel of [1, 2, 3, 4, 5]) {
    let b
    try { b = B.hacerBomba(1000 + s * 7, nivel) } catch (e) { problemas++; continue }
    const cfg = B.NIVELES[nivel - 1]
    if (b.modulos.length !== cfg.modulos) problemas++

    const cruzados = b.modulos.filter((m) => m.kind === 'cruzado').length
    if (cruzados > 1) cruzadoDoble++
    if (cruzados && nivel < 4) cruzadoFuera++

    for (const m of b.modulos) {
      vistos.set(m.kind, (vistos.get(m.kind) ?? 0) + 1)
      let r
      try { r = B.respuesta(m, b.carcasa) } catch (e) { problemas++; continue }

      // la respuesta tiene que caber en lo que se puede pulsar
      if (m.kind === 'cables') {
        if (!(r.corta >= 0 && r.corta < m.cables.length)) problemas++
        usados.cables.add(r.regla)
        variantes.set('cables', (variantes.get('cables') ?? new Set()).add(m.cables.join('-')))
      } else if (m.kind === 'boton') {
        if (!(r.soltarEn >= 0 && r.soltarEn <= 9)) problemas++
        usados.boton.add(r.regla)
        variantes.set('boton', (variantes.get('boton') ?? new Set()).add(m.color + m.palabra))
      } else if (m.kind === 'interruptores') {
        if (!(r.mascara >= 0 && r.mascara <= 15)) problemas++
        usados.interruptores.add(r.regla)
        variantes.set('interruptores', (variantes.get('interruptores') ?? new Set()).add(m.estado.join('') + m.led))
      } else if (m.kind === 'glifos') {
        const col = B.COLUMNAS[m.columna]
        if (r.orden.length !== 4) problemas++
        if (!m.muestra.every((g) => col.includes(g))) problemas++
        if (!r.orden.every((g) => m.muestra.includes(g))) problemas++
        // el orden tiene que ser estrictamente creciente en la columna
        for (let i = 1; i < r.orden.length; i++) if (col.indexOf(r.orden[i]) <= col.indexOf(r.orden[i - 1])) problemas++
        variantes.set('glifos', (variantes.get('glifos') ?? new Set()).add(m.columna + m.muestra.join('')))
      } else if (m.kind === 'memoria') {
        if (r.pulsa.length !== 4) problemas++
        if (!r.pulsa.every((p) => p >= 1 && p <= 4)) problemas++
        variantes.set('memoria', (variantes.get('memoria') ?? new Set()).add(m.etapas.map((e) => e.pantalla + e.botones.join('')).join('|')))
      } else if (m.kind === 'morse') {
        if (!/^\d{3}$/.test(r.cifras)) problemas++
        if (![...m.palabra].every((l) => B.MORSE[l])) problemas++
        variantes.set('morse', (variantes.get('morse') ?? new Set()).add(m.palabra))
      } else if (m.kind === 'claves') {
        if (r.palabra.length !== 5) problemas++
        if (m.ruedas.length !== 5) problemas++
        // cada rueda tiene que ofrecer la letra correcta
        for (let i = 0; i < 5; i++) if (!m.ruedas[i].includes(r.palabra[i])) problemas++
        variantes.set('claves', (variantes.get('claves') ?? new Set()).add(m.palabra))
      } else if (m.kind === 'cruzado') {
        if (!/^[A-Z]$/.test(r.letra)) problemas++
        if (!(m.ventana >= 55 && m.ventana <= 70)) problemas++
        variantes.set('cruzado', (variantes.get('cruzado') ?? new Set()).add(m.fila + '-' + m.col))
      }
    }
  }
}

ok(problemas === 0, `toda bomba generada se puede desarmar (${problemas} problemas)`)
ok(cruzadoDoble === 0, `nunca hay dos desarmados cruzados en la misma bomba (${cruzadoDoble})`)
ok(cruzadoFuera === 0, `el desarmado cruzado no sale antes del nivel 4 (${cruzadoFuera})`)
ok(vistos.size === 8, `aparecen los ocho tipos de módulo (${vistos.size})`)

// Ninguna regla muerta: si el manual la imprime, alguna bomba tiene que pedirla.
for (const [nombre, lista] of [['cables', B.REGLAS_CABLES], ['boton', B.REGLAS_BOTON], ['interruptores', B.REGLAS_INTERRUPTORES]]) {
  const faltan = []
  for (let i = 0; i < lista.length; i++) if (!usados[nombre].has(i)) faltan.push(i + 1)
  ok(faltan.length === 0, `todas las reglas de «${nombre}» llegan a usarse (sin usar: ${faltan.join(', ')})`)
}

// Variedad suficiente para que no se repita en dos noches.
for (const [nombre, set] of variantes) {
  ok(set.size >= 28, `«${nombre}» tiene al menos 28 variantes distintas (${set.size})`)
}

// Las tablas, coherentes entre sí
ok(Object.keys(B.FRECUENCIAS).length >= 28, `hay 28 palabras de morse o más (${Object.keys(B.FRECUENCIAS).length})`)
ok(new Set(Object.values(B.FRECUENCIAS)).size === Object.keys(B.FRECUENCIAS).length, 'dos palabras de morse nunca comparten código')
ok(B.CLAVES.every((p) => p.length === 5), 'todas las claves tienen cinco letras')
ok(new Set(B.CLAVES).size === B.CLAVES.length, 'no hay claves repetidas')
ok(B.CLAVES.length >= 28, `hay 28 claves o más (${B.CLAVES.length})`)
ok(B.PASOS_MEMORIA.length === 4, 'el manual de memoria tiene las cuatro etapas')
ok(B.COLUMNAS.every((c) => new Set(c).size === 6), 'cada columna de glifos tiene seis glifos distintos')
ok(B.TABLA_CRUZADA.length === 6 && B.TABLA_CRUZADA.every((f) => f.length === 6), 'la tabla cruzada es de seis por seis')
ok(B.NIVELES.length === 5, 'hay cinco niveles')
ok(B.NIVELES.every((n, i) => i === 0 || n.segundos < B.NIVELES[i - 1].segundos), 'cada nivel da menos tiempo que el anterior')
ok(B.NIVELES.every((n, i) => i === 0 || n.modulos > B.NIVELES[i - 1].modulos), 'cada nivel tiene más módulos que el anterior')
ok(B.NIVELES.every((n, i) => i === 0 || n.puntos > B.NIVELES[i - 1].puntos), 'cada nivel da más puntos que el anterior')

// La misma semilla da la misma bomba, siempre
const a = JSON.stringify(B.hacerBomba(99, 5)), c = JSON.stringify(B.hacerBomba(99, 5))
ok(a === c, 'la misma semilla genera exactamente la misma bomba')

console.log('')
console.log(`${SEMILLAS * 5} bombas generadas · ${[...vistos].map(([k, v]) => `${k}:${v}`).join(' ')}`)
console.log(`${bien} bien, ${mal} mal`)
process.exit(mal ? 1 : 0)
