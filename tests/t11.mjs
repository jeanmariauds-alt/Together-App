/** Encuentra la diferencia: misma escena en los dos, aciertos compartidos, fallos privados. */
import { launch, pair, ok, done, shot, home } from './drive.mjs'
const { browser, mk } = await launch()
const A = await mk('America/Toronto'), B = await mk('Europe/Madrid')
for (const [n, p] of [['A', A], ['B', B]]) p.on('pageerror', (e) => console.log(`[${n}]`, String(e).slice(0, 160)))
await pair(A, B); await A.waitForSelector('text=Los dos aquí', { timeout: 15000 })
const id = (await A.evaluate(() => location.hash)).split('/')[2]

await A.goto(`http://127.0.0.1:8080/index.html#/r/${id}/a/spot7`)
await A.getByRole('button', { name: /Empezar/i }).click()
await A.waitForFunction(() => /\/s\//.test(location.hash), null, { timeout: 10000 })
await home(B); await B.getByRole('button', { name: /Continúen/i }).click()

const esc = 'svg[aria-label="Escena"] > g'
await A.waitForSelector(esc, { timeout: 15000 }); await B.waitForSelector(esc, { timeout: 15000 })
const nA = await A.locator(esc).count(), nB = await B.locator(esc).count()
ok(nA === 10 && nB === 10, `los dos ven 10 objetos (A ${nA}, B ${nB})`)
await shot(A, '43-dif-A'); await shot(B, '44-dif-B')

const pos = (p) => p.locator(esc).evaluateAll((gs) => gs.map((g) => g.getAttribute('transform')))
const pa = await pos(A), pb = await pos(B)
const distintas = pa.filter((t, i) => t !== pb[i]).length
ok(distintas >= 1 && pa.filter((t, i) => t === pb[i]).length >= 4,
  `las escenas se parecen pero no son iguales (${distintas} piezas movidas o cambiadas)`)

const marca = async () => (await A.locator('main').innerText()).match(/(\d)\/5/)?.[1] ?? '?'
const vivo = async () => (await A.locator(esc).count()) === 10
let fallos = 0, aciertos = 0
for (let i = 0; i < 10 && await vivo(); i++) {
  const antes = await marca()
  await A.locator(esc).nth(i).click({ force: true })
  await A.waitForTimeout(260)
  const ahora = await marca()
  if (ahora === antes) fallos++; else aciertos++
}
ok(fallos > 0, `tocar donde no hay cambio no suma (${fallos} fallos)`)
ok(aciertos > 0, `tocar un cambio sí suma (${aciertos} aciertos)`)

await B.waitForTimeout(900)
if (await vivo()) {
  const anillos = await B.locator('svg[aria-label="Escena"] circle[stroke="#8fe0bd"]').count()
  ok(anillos === aciertos, `los aciertos aparecen marcados en la otra pantalla (${anillos})`)
} else ok(aciertos === 5, 'las 5 se encontraron en la primera pasada')

for (let v = 0; v < 4 && await vivo(); v++)
  for (let i = 0; i < 10 && await vivo(); i++) {
    await A.locator(esc).nth(i).click({ force: true }); await A.waitForTimeout(140)
  }
await A.waitForSelector('text=Las encontraron todas', { timeout: 10000 })
ok(true, 'se termina al dar con las 5')
await B.waitForSelector('text=Las encontraron todas', { timeout: 10000 })
ok(true, 'la otra pantalla también lo ve')
await shot(A, '45-dif-fin')
await browser.close(); done()
