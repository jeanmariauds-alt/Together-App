/**
 * El faro, en formato de habitación: cada uno tiene su sitio, los candados
 * piden lo que está en la otra pantalla, y el caso no se cierra con una sola
 * acusación.
 */
import { launch, pair, ok, done, shot, home } from './drive.mjs'
const { browser, mk } = await launch()
const A = await mk('America/Toronto'), B = await mk('Europe/Madrid')
for (const [n, p] of [['A', A], ['B', B]]) p.on('pageerror', (e) => console.log(`  [error ${n}]`, String(e).slice(0, 160)))
await pair(A, B)
await A.waitForSelector('text=Los dos aquí', { timeout: 15000 })
const follow = async () => { await home(B); await B.getByRole('button', { name: /Continúen/i }).click() }
const txt = (p) => p.locator('body').innerText()

const id = (await A.evaluate(() => location.hash)).split('/')[2]
await A.goto(`http://127.0.0.1:8080/index.html#/r/${id}/a/casofaro`)
await A.getByRole('button', { name: /Empezar/i }).click()
await A.waitForFunction(() => /\/s\//.test(location.hash), null, { timeout: 10000 })
await A.waitForSelector('text=El faro', { timeout: 15000 })
await follow()
await B.waitForSelector('text=El pueblo', { timeout: 15000 })

// ---- Cada uno está en un sitio distinto ----
const ta = await txt(A), tb = await txt(B)
ok(/Cuaderno/.test(ta) && /Sala de máquinas/.test(ta), 'quien se queda en el faro ve el faro')
ok(/La cantina/.test(tb) && /Capitanía/.test(tb), 'quien baja al pueblo ve el pueblo')
ok(!/La cantina/.test(ta) && !/Cuaderno/.test(tb), 'ninguno ve los sitios del otro')

// ---- Una pieza se abre y se lee ----
await A.getByText('Cuaderno', { exact: true }).click()
await A.getByText('Falta una hoja').click()
await A.waitForSelector('text=23:40', { timeout: 10000 })
ok(true, 'las piezas se abren y se leen')
await shot(A, '05-faro-pieza')

// ---- Las fotos de las pruebas se ven de verdad ----
const ancho = await A.locator('img').first().evaluate((el) => el.naturalWidth).catch(() => 0)
ok(ancho > 400, `la prueba se ve como fotografía (${ancho}px)`)

// ---- Se puede fijar en el tablero y el otro la ve ----
ok((await A.getByRole('button', { name: /Fijar en el tablero/i }).count()) === 1, 'una pista del faro se puede fijar')
await A.getByRole('button', { name: /Fijar en el tablero/i }).click()
await A.waitForTimeout(1500)
await B.getByRole('button', { name: /^Tablero/ }).click()
await B.waitForTimeout(1200)
ok(/1 de 30 fijadas/.test(await txt(B)), 'el del pueblo ve en la pared lo que fijó el del faro')
ok(/Falta una hoja/.test(await txt(B)), 'y ve de qué pieza se trata')
// ---- El candado pide lo que está en la otra pantalla ----
// volver al escritorio: la flecha de atrás, dos veces (pieza y app)
const atras = (p) => p.locator('button:has(svg.lucide-arrow-left)').first()
for (let i = 0; i < 2; i++) { await atras(A).click().catch(() => {}); await A.waitForTimeout(450) }
await A.getByRole('button', { name: /Radio costera/ }).click()
await A.waitForTimeout(900)
const candado = await txt(A)
ok(/hora exacta/i.test(candado), 'el candado de la radio pide una hora')
ok(/libreta/i.test(candado), 'y manda al otro lado a buscarla')

// quien está en el pueblo la encuentra en la libreta de la cantina
await B.getByRole('button', { name: /^Mi |^El pueblo/ }).first().click().catch(() => {})
await B.waitForTimeout(500)
await B.getByRole('button', { name: /La cantina/ }).click()
await B.waitForTimeout(500)
await B.getByRole('button', { name: /libreta de las cuentas/i }).click()
await B.waitForSelector('text=23:31', { timeout: 10000 })
ok(true, 'la clave está en la libreta de la cantina')

// y el del faro la teclea
await A.locator('input').first().fill('2331')
await A.getByRole('button', { name: /Abrir|Probar|Entrar|Comprobar/i }).first().click()
await A.waitForTimeout(1500)
ok(/Llamada de las|23:31/.test(await txt(A)), 'con la clave del otro se abre el archivo de la radio')
await shot(A, '06-faro-candado')

await browser.close(); done()
