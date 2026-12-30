import { launch, pair, ok, done, home } from './drive.mjs'
const ACT = ['likely','know','truthdare','never','guessmine','twotruths','either','deep','romantic','fun','spicy','future','confessions','idealdate','trip','rps','trivia','culture','speed','riddles','memory','spot','words','draw','songs','movies','characters','places','story','photos','search','surprise']
const COL = ['questionbank','dreams','letters','dates','capsule','memories']
const { browser, mk } = await launch()
const A = await mk('America/Toronto'), B = await mk('Europe/Madrid')
const errs = []
for (const [n, p] of [['A', A], ['B', B]]) p.on('pageerror', (e) => errs.push(n + ': ' + String(e).slice(0, 160)))
await pair(A, B)
await A.waitForSelector('text=Los dos aquí', { timeout: 15000 })
const id = (await A.evaluate(() => location.hash)).split('/')[2]

for (const a of ACT) {
  const before = errs.length
  try {
    await A.goto(`http://127.0.0.1:8080/index.html#/r/${id}/a/${a}`)
    await A.getByRole('button', { name: /Empezar/i }).click({ timeout: 8000 })
    await A.waitForFunction(() => /\/s\//.test(location.hash), null, { timeout: 10000 })
    await A.waitForTimeout(1800)
    const txtA = (await A.innerText('main')).trim()
    await home(B)
    await B.getByRole('button', { name: /Continúen/i }).click({ timeout: 10000 })
    await B.waitForFunction(() => /\/s\//.test(location.hash), null, { timeout: 10000 })
    await B.waitForTimeout(1800)
    const txtB = (await B.innerText('main')).trim()
    const btns = await A.locator('main button, main textarea, main input, main canvas').count()
    ok(txtA.length > 12 && txtB.length > 12 && btns > 0 && errs.length === before, `${a}: se abre en los dos y responde (${btns} controles)`)
  } catch (e) { ok(false, `${a}: ${String(e).split('\n')[0].slice(0, 90)}`) }
}
for (const c of COL) {
  const before = errs.length
  try {
    await A.goto(`http://127.0.0.1:8080/index.html#/r/${id}/k/${c}`)
    await A.waitForSelector('main button', { timeout: 8000 })
    const t = await A.innerText('main')
    ok(/Añadir|Escribir|Crear|Guardar/.test(t) && errs.length === before, `${c}: pantalla de guardado lista`)
  } catch (e) { ok(false, `${c}: ${String(e).split('\n')[0].slice(0, 90)}`) }
}
if (errs.length) console.log('\nerrores de página:\n' + errs.join('\n'))
await browser.close()
done()
