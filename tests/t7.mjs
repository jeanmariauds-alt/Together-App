/**
 * Los tres casos clásicos, en formato de habitación: cada uno en su sitio,
 * con candados y con el tablero compartido.
 */
import { launch, pair, ok, done, home, shot } from './drive.mjs'
const { browser, mk } = await launch()
const A = await mk('America/Toronto'), B = await mk('Europe/Madrid')
for (const [n, p] of [['A', A], ['B', B]]) p.on('pageerror', (e) => console.log(`  [error ${n}]`, String(e).slice(0, 200)))
await pair(A, B, 'Nico', 'Alma'); await A.waitForSelector('text=Los dos aquí', { timeout: 15000 })
const id = (await A.evaluate(() => location.hash)).split('/')[2]
const txt = (p) => p.locator('body').innerText()

const casos = [
  { ruta: 'casofaro', uno: 'El faro', otro: 'El pueblo', sitio1: 'Cuaderno', sitio2: 'La cantina', cerrado: 'Radio costera' },
  { ruta: 'casoteatro', uno: 'Entre bambalinas', otro: 'El foso y la sala', sitio1: 'Camerinos', sitio2: 'El foso', cerrado: 'Consola de luces' },
  { ruta: 'casoinvernadero', uno: 'La casa', otro: 'El invernadero y el campo', sitio1: 'La cocina', sitio2: 'El cobertizo', cerrado: 'El despacho' },
]

for (const c of casos) {
  await A.goto(`http://127.0.0.1:8080/index.html#/r/${id}/a/${c.ruta}`)
  await A.getByRole('button', { name: /Empezar/i }).click()
  await A.waitForFunction(() => /\/s\//.test(location.hash), null, { timeout: 10000 })
  await home(B); await B.getByRole('button', { name: /Continúen/i }).click()
  await B.waitForTimeout(2000)

  const ta = await txt(A), tb = await txt(B)
  ok(ta.includes(c.sitio1) && tb.includes(c.sitio2), `${c.ruta}: cada uno tiene sus sitios`)
  ok(!ta.includes(c.sitio2) && !tb.includes(c.sitio1), `${c.ruta}: ninguno ve los del otro`)
  ok(ta.includes(c.cerrado) || tb.includes(c.cerrado), `${c.ruta}: el sitio con candado está ahí`)
  ok(/Interrogatorios/.test(ta) && /Interrogatorios/.test(tb), `${c.ruta}: los dos pueden interrogar`)
  ok(/Tablero/.test(ta) && /Tablero/.test(tb), `${c.ruta}: los dos tienen el tablero`)

  // las piezas se abren y se dejan fijar
  // el botón del sitio lleva el nombre y, a veces, un número de piezas nuevas
  await A.getByRole('button', { name: new RegExp(c.sitio1) }).first().click()
  await A.waitForTimeout(500)
  const filas = A.locator('button:has(svg.lucide-chevron-right)')
  ok((await filas.count()) >= 1, `${c.ruta}: el sitio tiene piezas dentro`)
  await filas.first().click(); await A.waitForTimeout(600)
  ok((await A.getByRole('button', { name: /Fijar en el tablero/i }).count()) === 1, `${c.ruta}: la pieza se puede fijar`)
  await shot(A, `21-${c.ruta}`)
}

await browser.close(); done()
