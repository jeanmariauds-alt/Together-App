/** La bomba: uno tiene el artefacto y el otro el manual, y lo que pasa se ve en los dos. */
import { launch, pair, ok, done, home, shot } from './drive.mjs'
const { browser, mk } = await launch()
const A = await mk('America/Toronto'), B = await mk('Europe/Madrid')
for (const [n, p] of [['A', A], ['B', B]]) p.on('pageerror', (e) => console.log(`  [error ${n}]`, String(e).slice(0, 200)))
await pair(A, B, 'Nico', 'Alma'); await A.waitForSelector('text=Los dos aquí', { timeout: 15000 })
const id = (await A.evaluate(() => location.hash)).split('/')[2]
const txt = (p) => p.locator('body').innerText()

await A.goto(`http://127.0.0.1:8080/index.html#/r/${id}/a/bomba2`)
await A.getByRole('button', { name: /Empezar/i }).click()
await A.waitForFunction(() => /\/s\//.test(location.hash), null, { timeout: 10000 })
await home(B); await B.getByRole('button', { name: /Continúen/i }).click()
await B.waitForTimeout(2000)

const ta = await txt(A), tb = await txt(B)

// ---- papeles ----
// Se distinguen por algo que solo tiene cada uno: la carcasa y el aviso del manual.
const artA = /pilas:/.test(ta), artB = /pilas:/.test(tb)
ok(artA !== artB, 'uno tiene el artefacto y el otro el manual')
const art = artA ? A : B, man = artA ? B : A
ok(/No ves el artefacto/.test(artA ? tb : ta), 'al del manual se le dice que no ve el artefacto')
ok(/RECLUTA/i.test(ta) && /RECLUTA/i.test(tb), 'los dos ven el mismo nivel')

// ---- el artefacto ----
const tArt = await txt(art)
ok(/pilas:/.test(tArt) && /puertos:/.test(tArt), 'el artefacto enseña la carcasa: pilas y puertos')
ok(/[A-Z]{4}\d\d/.test(tArt), 'el artefacto enseña el número de serie')
const pestanas = await art.locator('button').filter({ hasText: /Cables|glifos|botón|Memoria|Morse|Ruedas|Interruptores|cruzado/i }).count()
ok(pestanas >= 3, `el artefacto tiene sus módulos en pestañas (${pestanas})`)

// ---- el manual ----
const tMan = await txt(man)
ok((await man.locator('input').count()) >= 1, 'el manual tiene buscador')
ok(!/pilas:/.test(tMan), 'el del manual no ve la carcasa del otro')
ok(['Cables', 'Teclado de glifos', 'El botón', 'Memoria', 'Morse', 'Ruedas', 'Interruptores', 'Desarmado cruzado'].every((t) => tMan.includes(t)),
   'el manual tiene las ocho secciones')

// una sección se abre y trae sus reglas
await man.getByRole('button', { name: /^Cables$/ }).click()
await man.waitForTimeout(500)
ok(/primera regla que se cumpla/i.test(await txt(man)), 'las reglas de los cables se leen')
await shot(man, '95-bomba-manual')

// el buscador encuentra dentro de las reglas, no solo en los títulos
await man.getByRole('button', { name: /Índice/ }).click()
await man.waitForTimeout(300)
await man.locator('input').first().fill('pilas')
await man.waitForTimeout(500)
ok(/en las reglas/i.test(await txt(man)), 'el buscador mira también dentro de las reglas')
await man.locator('input').first().fill('')

// ---- el reloj corre en los dos ----
const reloj = async (p) => (await txt(p)).match(/(\d+):(\d\d)/)?.[0]
const r1 = await reloj(art)
await art.waitForTimeout(2500)
const r2 = await reloj(art)
ok(r1 !== r2, 'el reloj corre')
ok((await reloj(man)) !== undefined, 'el del manual también ve el reloj')

// ---- lo que hace uno se ve en el otro ----
await shot(art, '96-bomba-artefacto')
const antes = await txt(man)
// se corta un cable: o acierta o suma un fallo, pero algo tiene que cambiar en los dos
await art.getByRole('button', { name: /^Cables$/ }).first().click().catch(() => {})
await art.waitForTimeout(400)
const cables = art.locator('button').filter({ hasText: /^(rojo|azul|amarillo|blanco|negro|verde)$/ })
if (await cables.count()) {
  await cables.first().click()
} else {
  // el primer módulo no era de cables: se usa el que haya
  await art.locator('main button, button').nth(6).click().catch(() => {})
}
await art.waitForTimeout(1800)
const despues = await txt(man)
ok(antes !== despues, 'lo que toca uno se refleja en la pantalla del otro')

await browser.close(); done()
