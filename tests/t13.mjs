/** Otra ronda: los dos tienen que acabar en la MISMA partida nueva. */
import { launch, pair, ok, done, home } from './drive.mjs'
const { browser, mk } = await launch()
const A = await mk('America/Toronto'), B = await mk('Europe/Madrid')
await pair(A, B, 'Nico', 'Alma'); await A.waitForSelector('text=Los dos aquí', { timeout: 15000 })
const id = (await A.evaluate(() => location.hash)).split('/')[2]
const sesion = async (p) => (await p.evaluate(() => location.hash)).split('/s/')[1]
const txt = (p) => p.locator('body').innerText()

// Una partida corta: adivinanzas de una sola ronda no hay, usamos "quien" con 1 ronda
await A.goto(`http://127.0.0.1:8080/index.html#/r/${id}/a/likely`)
const slider = A.locator('input[type=range]')
if (await slider.count()) await slider.first().fill('1')
await A.getByRole('button', { name: /Empezar/i }).click()
await A.waitForFunction(() => /\/s\//.test(location.hash), null, { timeout: 10000 })
await home(B); await B.getByRole('button', { name: /Continúen/i }).click()
await B.waitForFunction(() => /\/s\//.test(location.hash), null, { timeout: 15000 })
ok(await sesion(A) === await sesion(B), 'los dos empiezan en la misma partida')

// Jugar las rondas hasta el final
for (let v = 0; v < 12; v++) {
  if (/Otra ronda/.test(await txt(A))) break
  for (const p of [A, B]) {
    const o = p.locator('main button').filter({ hasNotText: /Inicio|Chat|Nosotros|Ajustes|Salir|Siguiente|Ver resultado|Otra ronda|Volver/ })
    if (await o.count()) await o.first().click().catch(() => {})
  }
  await A.waitForTimeout(600)
  const sig = A.getByRole('button', { name: /Siguiente|Ver resultado/i })
  if (await sig.count()) { await sig.first().click(); await A.waitForTimeout(700) }
}
ok(/Otra ronda/.test(await txt(A)), 'se llega al resultado final')

// Los dos pulsan Otra ronda casi a la vez
const antes = await sesion(A)
await Promise.all([A, B].map(async (p) => {
  const b = p.getByRole('button', { name: /Otra ronda/i })
  if (await b.count()) await b.click()
}))
await A.waitForTimeout(3500)
const sA = await sesion(A), sB = await sesion(B)
ok(sA !== antes, 'empieza una partida nueva')
ok(sA === sB, `los dos quedan en la misma partida nueva (${String(sA).slice(0, 8)} / ${String(sB).slice(0, 8)})`)
await browser.close(); done()
