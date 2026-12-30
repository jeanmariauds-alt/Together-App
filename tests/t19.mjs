/**
 * La escena del misterio: cada uno con su aparato y una pared compartida.
 * Lo que se fija, se mueve o se une tiene que verse en los dos teléfonos.
 */
import { launch, pair, ok, done, home, shot } from './drive.mjs'
const { browser, mk } = await launch()
const A = await mk('America/Toronto'), B = await mk('Europe/Madrid')
for (const [n, p] of [['A', A], ['B', B]]) p.on('pageerror', (e) => console.log(`  [error ${n}]`, String(e).slice(0, 200)))
await pair(A, B, 'Nico', 'Alma'); await A.waitForSelector('text=Los dos aquí', { timeout: 15000 })
const id = (await A.evaluate(() => location.hash)).split('/')[2]
const txt = (p) => p.locator('body').innerText()

await A.goto(`http://127.0.0.1:8080/index.html#/r/${id}/a/casofinde`)
await A.getByRole('button', { name: /Empezar/i }).click()
await A.waitForFunction(() => /\/s\//.test(location.hash), null, { timeout: 10000 })
await home(B); await B.getByRole('button', { name: /Continúen/i }).click()
await B.waitForTimeout(2000)

// ---- cada uno en su aparato ----
const ta = await txt(A), tb = await txt(B)
ok(/Mi teléfono/.test(ta), 'quien lleva el teléfono ve un teléfono')
ok(/Mi portátil/.test(tb), 'quien lleva el portátil ve un portátil')
ok(/\d\d:\d\d/.test(ta), 'el teléfono tiene su barra de estado con la hora')
ok(!/Correo/.test(ta) && !/Mensajes/.test(tb), 'ninguno ve las apps del otro')
await shot(A, '97-escena-telefono'); await shot(B, '98-escena-portatil')

// ---- abrir una pieza y fijarla ----
await A.getByRole('button', { name: /Mensajes/ }).click()
await A.waitForTimeout(500)
await A.getByRole('button', { name: /Mara/ }).first().click()
await A.waitForTimeout(600)
ok((await A.getByRole('button', { name: /Fijar en el tablero/i }).count()) === 1, 'cada pieza se puede fijar')
await A.getByRole('button', { name: /Fijar en el tablero/i }).click()
await A.waitForTimeout(1500)
ok(/Quitar del tablero/i.test(await txt(A)), 'el botón cambia a quitar cuando ya está fijada')

// ---- la pared es compartida ----
await A.getByRole('button', { name: /^Tablero/ }).click()
await A.waitForTimeout(700)
await B.getByRole('button', { name: /^Tablero/ }).click()
await B.waitForTimeout(1500)
ok(/1 de 30 fijadas/.test(await txt(A)), 'el que la fijó la ve en la pared')
ok(/1 de 30 fijadas/.test(await txt(B)), 'el otro también la ve, sin haberla abierto')
ok(/Mara/.test(await txt(B)), 'y ve de qué pieza se trata')

// ---- un papelito ----
await B.getByRole('button', { name: /Nota/ }).click()
await B.waitForTimeout(400)
await B.locator('input').first().fill('la coartada del sábado no cuadra')
await B.getByRole('button', { name: /Colgar/ }).click()
await B.waitForTimeout(1500)
ok(/2 de 30 fijadas/.test(await txt(B)), 'el papelito se cuelga')
ok(/la coartada del sábado/.test(await txt(A)), 'y el otro lo lee al instante')

// ---- unir dos tarjetas con hilo ----
const hilos = async (p) => p.evaluate(() => document.querySelectorAll('svg line[stroke="#e2566f"]').length)
ok((await hilos(A)) === 0, 'al principio no hay hilos')
await A.getByRole('button', { name: /Hilo/ }).click()
await A.waitForTimeout(300)
const tarjetas = A.locator('div[style*="rotate"]')
ok((await tarjetas.count()) === 2, 'hay dos tarjetas en la pared')
await tarjetas.nth(0).click(); await A.waitForTimeout(300)
await tarjetas.nth(1).click(); await A.waitForTimeout(1500)
ok((await hilos(A)) === 1, 'las dos quedan unidas con un hilo')
ok((await hilos(B)) === 1, 'el hilo se ve también en el otro teléfono')
await shot(A, '99-corcho')

// ---- mover una tarjeta ----
const donde = async (p) => p.evaluate(() => {
  const d = document.querySelector('div[style*="rotate"]')
  return d ? Math.round(d.getBoundingClientRect().left) : -1
})
const antes = await donde(B)
const caja = await tarjetas.nth(0).boundingBox()
await A.mouse.move(caja.x + caja.width / 2, caja.y + caja.height / 2)
await A.mouse.down()
await A.mouse.move(caja.x + caja.width / 2 - 70, caja.y + caja.height / 2 + 90, { steps: 10 })
await A.mouse.up()
await A.waitForTimeout(1800)
ok((await donde(B)) !== antes, 'moverla en una pantalla la mueve en la otra')

// ---- se resuelve desde la pared ----
ok((await A.getByRole('button', { name: /Resolver el caso/i }).count()) === 1, 'se puede acusar desde la pared')
await A.getByRole('button', { name: /Resolver el caso/i }).click()
await A.waitForTimeout(1200)
ok(/Responde por tu cuenta/.test(await txt(A)), 'el veredicto se responde por separado')

await browser.close(); done()
