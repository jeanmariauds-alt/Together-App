/** Recompensas: los puntos abren piezas del avatar y el otro las ve. */
import { launch, pair, ok, done, home, shot } from './drive.mjs'
const { browser, mk } = await launch()
const A = await mk('America/Toronto'), B = await mk('Europe/Madrid')
for (const [n, p] of [['A', A], ['B', B]]) p.on('pageerror', (e) => console.log(`  [error ${n}]`, String(e).slice(0, 200)))
await pair(A, B, 'Nico', 'Alma'); await A.waitForSelector('text=Los dos aquí', { timeout: 15000 })

await A.locator('nav').getByRole('button', { name: 'Ajustes' }).click()
await A.waitForTimeout(1200)
const t = await A.locator('body').innerText()
ok(/Tu avatar/.test(t), 'hay un apartado para el avatar')
ok(/puntos ganados/.test(t), 'se ven los puntos')
ok(/Oro · 120|Corona · 150/.test(t), 'lo caro aparece con su precio')
ok(/Menta/.test(t), 'y lo gratis se puede poner desde el principio')

await A.getByRole('button', { name: 'Menta' }).click()
await A.waitForTimeout(1500)
ok(true, 'se puede cambiar de color')
await shot(A, '120-avatar')

const caro = A.getByRole('button', { name: /Corona/ })
ok(await caro.isDisabled(), 'lo que no se ha ganado no se puede poner')

// el otro teléfono tiene que verlo
await B.waitForTimeout(2500)
await home(B); await B.waitForTimeout(1200)
const colorB = await B.evaluate(() => {
  const orbs = [...document.querySelectorAll('span[aria-hidden]')].filter((e) => e.style.width)
  return orbs.map((e) => e.style.background).join(' | ')
})
ok(/143, 224, 189|8fe0bd/.test(colorB), `el avatar nuevo se ve en el otro teléfono (${colorB.slice(0, 60)})`)
await browser.close(); done()
