/** El caso del fin de semana: dos aparatos distintos, cruces, candado y audio. */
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
await B.waitForTimeout(1800)

const a1 = await txt(A), b1 = await txt(B)
ok(/Mi teléfono/.test(a1) && /Mi portátil/.test(b1), 'cada uno registra un aparato distinto')
ok(/Mensajes/.test(a1) && !/Mensajes/.test(b1), 'las apps del teléfono no salen en el portátil')
ok(/Correo/.test(b1) && !/Correo/.test(a1), 'y al revés')

const volver = async (p) => { for (let i = 0; i < 3; i++) { const b = p.locator('main button, body button').filter({ hasText: '' }); break } }
const abrirApp = async (p, nombre) => { await p.getByRole('button', { name: new RegExp(nombre) }).first().click(); await p.waitForTimeout(500) }
const atras = async (p) => { await p.locator('button').filter({ has: p.locator('svg.lucide-arrow-left') }).first().click().catch(async () => {
  await p.getByRole('button').nth(1).click() }); await p.waitForTimeout(400) }

// A: el carrete da la ficha del tren
await abrirApp(A, 'Fotos')
await A.getByRole('button', { name: /Carrete/ }).click(); await A.waitForTimeout(500)
const miniaturas = await A.locator('img[src*="caso/"]').count()
ok(miniaturas >= 8, `el carrete enseña las fotos (${miniaturas})`)
await A.locator('img[src*="foto-anden"]').first().click({ force: true }); await A.waitForTimeout(700)
await shot(A, '103-caso-foto')

// B: el correo del billete
await abrirApp(B, 'Correo')
await B.getByRole('button', { name: /billete/i }).click(); await B.waitForTimeout(900)
const b2 = await txt(B)
ok(/2 viajeros|Viajeros: 2/.test(b2), 'el billete dice que fueron dos')

// el cruce tiene que salir solo en los dos
await A.waitForTimeout(2500)
await atras(A); await atras(A)
await B.waitForTimeout(800); await atras(B); await atras(B)
await A.waitForTimeout(1500)
const cruceA = /No fue solo/.test(await txt(A)), cruceB = /No fue solo/.test(await txt(B))
ok(cruceA && cruceB, 'el cruce aparece en los dos aparatos a la vez')
await shot(A, '104-caso-cruce')

// candado: la pista está en el otro lado
await abrirApp(A, 'Privado')
const a3 = await txt(A)
ok(/cuatro cifras|Privado/.test(a3), 'el álbum pide un código')
ok(/portátil|otro/i.test(a3), 'y la pista manda al otro aparato')
const caja = A.locator('input[placeholder="Escríbelo aquí"]')
await caja.fill('1906')
await A.getByRole('button', { name: /Probar/ }).click()
await A.waitForTimeout(1200)
ok(!/cuatro cifras/.test(await txt(A)), 'con el código correcto se abre')
await shot(A, '105-caso-album')

await browser.close(); done()
