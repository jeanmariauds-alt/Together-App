/** Las respuestas del otro tienen que verse al terminar la ronda, no "undefined". */
import { launch, pair, ok, done, home, shot } from './drive.mjs'
const { browser, mk } = await launch()
const A = await mk('America/Toronto'), B = await mk('Europe/Madrid')
await pair(A, B, 'Nico', 'Alma')
await A.waitForSelector('text=Los dos aquí', { timeout: 15000 })
const id = (await A.evaluate(() => location.hash)).split('/')[2]
const txt = (p) => p.locator('body').innerText()

async function abrir(act) {
  await A.goto(`http://127.0.0.1:8080/index.html#/r/${id}/a/${act}`)
  await A.getByRole('button', { name: /Empezar/i }).click()
  await A.waitForFunction(() => /\/s\//.test(location.hash), null, { timeout: 10000 })
  await home(B)
  await B.getByRole('button', { name: /Continúen/i }).click()
  await B.waitForFunction(() => /\/s\//.test(location.hash), null, { timeout: 15000 })
  await B.waitForTimeout(1200)
}
const enviar = async (p, t) => {
  await p.locator('textarea').first().fill(t)
  await p.getByRole('button', { name: /Enviar|Adivinar/i }).first().click()
  await p.waitForTimeout(900)
}

// 1 · Adivina mi respuesta: cada uno escribe con una clave distinta
await abrir('guessmine')
const [dueño, otro] = /Escribe tu respuesta real/.test(await txt(A)) ? [A, B] : [B, A]
await enviar(dueño, 'el mar en invierno')
await enviar(otro, 'el mar en invierno')
for (const p of [dueño, otro]) await p.waitForSelector('text=/Acertó|No era eso/', { timeout: 15000 })
const vD = await txt(dueño), vO = await txt(otro)
ok(!/undefined/i.test(vD), 'quien responde no ve huecos')
ok(!/undefined/i.test(vO), 'quien adivina no ve huecos')
ok(/el mar en invierno/.test(vO), 'quien adivina ve la respuesta verdadera escrita')
ok(/el mar en invierno/.test(vD), 'quien responde ve el intento del otro')
ok(/Acertó/.test(vO), 'y el acierto se reconoce')
await shot(otro, '50-adivina')

// 2 · ¿Qué tanto nos conocemos?: opciones, no texto
await abrir('know')
const elegir = async (p) => {
  const o = p.locator('main button').filter({ hasNotText: /Inicio|Chat|Nosotros|Ajustes|Salir|Siguiente/ })
  await o.first().waitFor({ timeout: 10000 }); await o.nth(1).click(); await p.waitForTimeout(900)
}
await elegir(A); await elegir(B)
await A.waitForTimeout(2000)
ok(!/undefined/i.test(await txt(A)) && !/undefined/i.test(await txt(B)), 'nos conocemos: ningún hueco al revelar')
ok(/Acert|No era eso|te conoce|Intento de|Tu intento/i.test(await txt(A)), 'nos conocemos: sale el resultado de la ronda')
ok(/✓/.test(await txt(A)) && /✓/.test(await txt(B)), 'los dos aparecen marcados como que ya respondieron')
// Siguiente a la vez no debe saltarse una pregunta
const ronda = async (p) => (await txt(p)).match(/Ronda (\d+) de/)?.[1]
const antes = await ronda(A)
await Promise.all([A, B].map((p) => p.getByRole('button', { name: /Siguiente/i }).first().click()))
await A.waitForTimeout(2500)
ok(await ronda(A) === String(Number(antes) + 1), `pulsando Siguiente los dos a la vez se avanza una sola ronda (${antes} -> ${await ronda(A)})`)
ok(await ronda(B) === await ronda(A), 'y los dos quedan en la misma ronda')

// 3 · Dos verdades y una mentira: hay que PODER LEER las frases del otro
await abrir('twotruths')
const [escritor, lector] = (await A.locator('textarea').count()) >= 3 ? [A, B] : [B, A]
const cajas = await escritor.locator('textarea').all()
await cajas[0].fill('Nací en una isla'); await cajas[1].fill('Toco el piano'); await cajas[2].fill('He visto una ballena')
await escritor.getByRole('button', { name: 'Esta es la mentira' }).nth(1).click()
await escritor.getByRole('button', { name: /Enviar las tres/i }).click()
await lector.waitForTimeout(2500)
const leido = await txt(lector)
ok(/Nací en una isla/.test(leido), 'quien adivina puede leer las tres frases')
ok(!/undefined/i.test(leido), 'y sin huecos')
await shot(lector, '51-dosverdades')

await browser.close(); done()
