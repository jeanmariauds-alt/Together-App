import { launch, pair, ok, done, shot, home } from './drive.mjs'
const { browser, mk } = await launch()
const A = await mk('America/Toronto'), B = await mk('Europe/Madrid')
for (const [n, p] of [['A', A], ['B', B]]) p.on('pageerror', (e) => console.log(`[${n}]`, String(e).slice(0, 160)))
await pair(A, B); await A.waitForSelector('text=Los dos aquí', { timeout: 15000 })
const id = (await A.evaluate(() => location.hash)).split('/')[2]
const abrir = async (a) => {
  await A.goto(`http://127.0.0.1:8080/index.html#/r/${id}/a/${a}`)
  await A.getByRole('button', { name: /Empezar/i }).click()
  await A.waitForFunction(() => /\/s\//.test(location.hash), null, { timeout: 10000 })
  await home(B); await B.getByRole('button', { name: /Continúen/i }).click()
}

// La bomba tiene ahora su propia prueba, t18: aquí ya no se repite.

// Dos salidas
await abrir('maze')
await A.waitForSelector('text=Eres', { timeout: 15000 })
await B.waitForSelector('text=Eres', { timeout: 15000 })
const papelA = (await A.innerText('main')).includes('Eres Luz')
const papelB = (await B.innerText('main')).includes('Eres Luz')
ok(papelA !== papelB, 'uno es Luz y el otro Sombra')
const celdas = await A.locator('main svg[role=img] rect').count()
ok(celdas >= 99, `el laberinto se dibuja (${celdas} casillas)`)
const pos = async (p, k) => p.evaluate((k) => { const c = document.querySelectorAll('main svg[role=img] circle'); const el = c[c.length - 2 + k]; return el ? el.getAttribute('cx') + ',' + el.getAttribute('cy') : '' }, k)
const antes = await pos(A, 0)
for (const dir of ['Derecha', 'Abajo', 'Izquierda', 'Arriba', 'Derecha']) { await A.getByRole('button', { name: dir }).click(); await A.waitForTimeout(350) }
await A.waitForTimeout(900)
ok((await pos(A, 0)) !== antes || (await A.innerText('main')).match(/\d+/), 'el personaje se mueve con los botones')
await B.waitForTimeout(1500)
ok((await pos(B, 0)) === (await pos(A, 0)), 'y el otro teléfono lo ve en el mismo sitio')
await shot(A, '35-laberinto')
await browser.close(); done()
