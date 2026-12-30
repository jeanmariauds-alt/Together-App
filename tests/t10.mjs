import { launch, pair, ok, done, shot, home } from './drive.mjs'
const { browser, mk } = await launch()
const A = await mk('America/Toronto'), B = await mk('Europe/Madrid')
for (const [n, p] of [['A', A], ['B', B]]) p.on('pageerror', (e) => console.log(`[${n}]`, String(e).slice(0, 200)))
await pair(A, B); await A.waitForSelector('text=Los dos aquí', { timeout: 15000 })
const id = (await A.evaluate(() => location.hash)).split('/')[2]
await A.goto(`http://127.0.0.1:8080/index.html#/r/${id}/a/phonecase`)
await A.getByRole('button', { name: /Empezar/i }).click()
await A.waitForSelector('text=El encargo', { timeout: 15000 })
await home(B); await B.getByRole('button', { name: /Continúen/i }).click()
await B.waitForSelector('text=El encargo', { timeout: 15000 })
const brA = await A.innerText('main'), brB = await B.innerText('main')
ok(brA.includes('TELÉFONO') !== brB.includes('TELÉFONO'), 'uno recibe el teléfono y el otro la copia del ordenador')
const apps = async (p) => p.locator('main .grid-cols-3 button').count()
ok((await apps(A)) === 6 && (await apps(B)) === 6, 'cada uno ve sus seis aplicaciones')
await shot(A, '36-caso-telefono')

// Leer una conversación
await A.getByRole('button', { name: /Mensajes|Correo/ }).first().click()
await A.waitForTimeout(500)
await A.locator('main button').nth(5).click()
await A.waitForTimeout(900)
ok((await A.innerText('main')).length > 150, 'se puede leer una pieza entera')
await shot(A, '37-caso-chat')

// Lo que encuentra uno aparece en la libreta del otro
await B.locator('main button:has-text("Libreta")').click()
await B.waitForTimeout(1500)
ok(!(await B.innerText('main')).includes('La libreta está en blanco'), 'lo que encuentra uno aparece en la libreta del otro')

// El candado necesita información del otro lado
await A.locator('main button:has-text("Teléfono"), main button:has-text("Copia")').first().click()
await A.waitForTimeout(400)
const lado1 = (await A.innerText('main')).includes('Álbum oculto')
const quien = lado1 ? A : B
await quien.locator('main button:has-text("Álbum oculto")').click()
await quien.waitForTimeout(600)
ok((await quien.innerText('main')).includes('cuatro cifras'), 'el álbum oculto pide una clave')
await quien.getByLabel('Clave').fill('1234')
await quien.getByRole('button', { name: 'Abrir' }).click()
await quien.waitForTimeout(600)
ok((await quien.innerText('main')).includes('No es esa'), 'una clave inventada no abre nada')
await quien.getByLabel('Clave').fill('0612')
await quien.getByRole('button', { name: 'Abrir' }).click()
await quien.waitForTimeout(1200)
ok(!(await quien.innerText('main')).includes('cuatro cifras'), 'la clave correcta (que está en el otro lado) sí abre')
await shot(quien, '38-caso-album')

// Los cruces se desbloquean con piezas de los dos
const otro = lado1 ? B : A
await otro.locator('main button:has-text("Cruces")').click()
await otro.waitForTimeout(800)
const txt = await otro.innerText('main')
ok(/Les faltan piezas/.test(txt), 'los cruces muestran cuántas piezas faltan sin destripar nada')
ok((txt.match(/Les faltan piezas|Tienen todas las piezas/g) ?? []).length === 7, 'hay siete cruces por cerrar')
await shot(otro, '39-caso-cruces')
await browser.close(); done()
