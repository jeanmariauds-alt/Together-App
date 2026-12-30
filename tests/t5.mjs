import { launch, pair, ok, done, home, shot } from './drive.mjs'
const { browser, mk } = await launch()
const A = await mk('America/Toronto'), B = await mk('Europe/Madrid')
await pair(A, B); await A.waitForSelector('text=Los dos aquí', { timeout: 15000 })
const id = (await A.evaluate(() => location.hash)).split('/')[2]
const open = async (a) => { await A.goto(`http://127.0.0.1:8080/index.html#/r/${id}/a/${a}`); await A.getByRole('button', { name: /Empezar/i }).click(); await A.waitForFunction(() => /\/s\//.test(location.hash), null, { timeout: 10000 }); await home(B); await B.getByRole('button', { name: /Continúen/i }).click() }

// Velocidad: cuenta atrás y puntos al más rápido
await open('speed')
await A.waitForSelector('main button[aria-pressed]', { timeout: 10000 })
await B.waitForSelector('main button[aria-pressed]', { timeout: 10000 })
ok(true, 'velocidad: la pregunta aparece tras la cuenta atrás')
const correctA = await A.locator('main button[aria-pressed]').first().innerText()
await A.locator('main button[aria-pressed]').first().click()
await B.waitForTimeout(600)
await B.locator('main button[aria-pressed]').first().click()
await A.waitForSelector('text=ms', { timeout: 10000 })
ok((await A.innerText('main')).includes('ms'), 'velocidad: se muestran los tiempos de reacción')
void correctA
await shot(A, '14-velocidad')

// Observación
await open('spot')
await A.waitForSelector('main button[aria-label^="Casilla"]', { timeout: 10000 })
await B.waitForSelector('main button[aria-label^="Casilla"]', { timeout: 10000 })
const n = await A.locator('main button[aria-label^="Casilla"]').count()
ok(n === 16, 'observación: cuadrícula visible en los dos (' + n + ' casillas)')
await A.locator('main button[aria-label^="Casilla"]').nth(0).click()
await B.locator('main button[aria-label^="Casilla"]').nth(1).click()
await A.waitForSelector('text=Siguiente', { timeout: 10000 })
ok(true, 'observación: la ronda se resuelve con los dos')
await shot(A, '15-observacion')

// Piedra, papel o tijera completo
await open('rps')
await A.waitForSelector('text=Ronda 1 de 5', { timeout: 10000 })
for (let r = 0; r < 5; r++) {
  await A.getByRole('button', { name: /Piedra/i }).click()
  await B.getByRole('button', { name: /Tijera/i }).click()
  await A.waitForSelector('text=¡Ganaste!', { timeout: 10000 })
  if (r < 4) { await A.getByRole('button', { name: /Siguiente/i }).click(); await A.waitForSelector(`text=Ronda ${r + 2} de 5`, { timeout: 10000 }) }
}
await A.getByRole('button', { name: /Ver resultado/i }).click()
await A.waitForSelector('text=Resultado', { timeout: 10000 })
ok((await A.innerText('main')).includes('5'), 'piedra, papel o tijera: cinco rondas y marcador final')
await B.waitForSelector('text=Resultado', { timeout: 10000 })
ok(true, 'el final se ve en los dos')
await shot(A, '16-resultado')

// Puntos acumulados en el panel
await home(A)
await A.waitForSelector('text=pts', { timeout: 10000 })
const pts = (await A.innerText('main')).match(/(\d+) pts/)
ok(pts && Number(pts[1]) > 0, 'los puntos se acumulan en el panel: ' + (pts?.[0] ?? '—'))

// Tema claro y colores
await A.locator('nav').getByRole('button', { name: 'Ajustes' }).click()
await A.getByRole('button', { name: 'Ciruela' }).click()
await A.getByRole('radio', { name: 'Claro' }).click()
await A.waitForTimeout(400)
const mode = await A.evaluate(() => document.documentElement.getAttribute('data-mode') + '/' + document.documentElement.getAttribute('data-theme'))
ok(mode === 'light/ciruela', 'tema y modo claro se aplican: ' + mode)
await shot(A, '17-tema-claro')
await A.reload(); await A.waitForTimeout(1500)
ok((await A.evaluate(() => document.documentElement.getAttribute('data-mode'))) === 'light', 'y se recuerdan al recargar')

await browser.close(); done()
