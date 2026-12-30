/** Lo que ya jugaron no debe volver a salir, aunque empiece el otro. */
import { launch, pair, ok, done, home } from './drive.mjs'
const { browser, mk } = await launch()
const A = await mk('America/Toronto'), B = await mk('Europe/Madrid')
await pair(A, B, 'Nico', 'Alma'); await A.waitForSelector('text=Los dos aquí', { timeout: 15000 })
const id = (await A.evaluate(() => location.hash)).split('/')[2]

const preguntas = async (p, act) => {
  await p.goto(`http://127.0.0.1:8080/index.html#/r/${id}/a/${act}`)
  await p.getByRole('button', { name: /Empezar/i }).click()
  await p.waitForFunction(() => /\/s\//.test(location.hash), null, { timeout: 10000 })
  await p.waitForTimeout(1200)
  return await p.evaluate(() => {
    const h = location.hash.split('/s/')[1]
    return h
  })
}
const items = async (p) => p.evaluate(async () => {
  const id = location.hash.split('/s/')[1]
  const r = await fetch('http://127.0.0.1:8787/rest/v1/sessions?id=eq.' + id + '&select=config', {
    headers: { apikey: 'test', Authorization: 'Bearer ' + JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => k.includes('auth-token')))).access_token },
  })
  const [s] = await r.json(); return s.config.items
})

await preguntas(A, 'likely')
const uno = await items(A)
ok(Array.isArray(uno) && uno.length > 0, `la primera partida trae ${uno?.length} frases`)

// la segunda vez, y desde el OTRO teléfono
await home(B)
await preguntas(B, 'likely')
const dos = await items(B)
const repes = uno.filter((x) => dos.includes(x))
ok(repes.length === 0, `ninguna frase se repite al empezar desde el otro teléfono (${repes.length} repetidas)`)

await preguntas(A, 'likely')
const tres = await items(A)
const repes2 = [...uno, ...dos].filter((x) => tres.includes(x))
ok(repes2.length === 0, `tampoco en la tercera (${repes2.length} repetidas)`)
await browser.close(); done()
