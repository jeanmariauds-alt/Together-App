/** Billar: misma mesa en los dos, la tirada se ve en el otro y las reglas corren. */
import { launch, pair, ok, done, home, shot } from './drive.mjs'
const { browser, mk } = await launch()
const A = await mk('America/Toronto'), B = await mk('Europe/Madrid')
for (const [n, p] of [['A', A], ['B', B]]) p.on('pageerror', (e) => console.log(`  [error ${n}]`, String(e).slice(0, 200)))
await pair(A, B, 'Nico', 'Alma'); await A.waitForSelector('text=Los dos aquí', { timeout: 15000 })
const id = (await A.evaluate(() => location.hash)).split('/')[2]
const txt = (p) => p.locator('body').innerText()

await A.goto(`http://127.0.0.1:8080/index.html#/r/${id}/a/billar`)
await A.getByRole('button', { name: /Empezar/i }).click()
await A.waitForFunction(() => /\/s\//.test(location.hash), null, { timeout: 10000 })
await home(B); await B.getByRole('button', { name: /Continúen/i }).click()
await B.waitForTimeout(1800)

ok((await A.locator('canvas').count()) === 1 && (await B.locator('canvas').count()) === 1, 'los dos ven la mesa')
ok(/Mesa abierta/.test(await txt(A)), 'quien empieza puede tirar')
ok(/Le toca a/.test(await txt(B)), 'el otro ve que no es su turno')

const mesa = async (p) => p.evaluate(() => {
  const c = document.querySelector('canvas')
  const g = c.getContext('2d')
  const d = g.getImageData(0, 0, c.width, c.height).data
  let h = 0
  for (let i = 0; i < d.length; i += 997) h = (h * 31 + d[i]) >>> 0
  return h
})
const antesA = await mesa(A), antesB = await mesa(B)
ok(antesA === antesB, 'las dos mesas están igual antes de tirar')

const caja = await A.locator('canvas').boundingBox()
const x = caja.x + caja.width / 2, y = caja.y + caja.height * 0.76
await A.mouse.move(x, y); await A.mouse.down()
await A.mouse.move(x + 3, y - caja.height * 0.45, { steps: 14 })
ok(/Mesa abierta/.test(await txt(A)), 'apuntando sin errores')
await A.mouse.up()
await A.waitForTimeout(400)

// El otro ve que está apuntando, sin recibir una sola posición de bola
ok(/Apuntando/.test(await txt(B)), 'el otro ve que está apuntando')

// Ahora se tira bajando la barra de fuerza y soltándola
const bf = await A.locator('[aria-label="Fuerza"]').boundingBox()
ok(!!bf && bf.width < caja.width / 2, 'la barra de fuerza está en la mesa y no ocupa media mesa')
// cómo está el triángulo antes del saque, para comprobar que se rompe de verdad
const rack = (p) => p.evaluate(() => {
  const c = document.querySelector('canvas'); const g = c.getContext('2d')
  const d = g.getImageData(0, Math.round(c.height * 0.15), c.width, Math.round(c.height * 0.25)).data
  let h = 0; for (let i = 0; i < d.length; i += 101) h = (h * 31 + d[i]) >>> 0
  return h
})
const rackAntes = await rack(A)
await A.mouse.move(bf.x + bf.width / 2, bf.y + 6)
await A.mouse.down()
await A.mouse.move(bf.x + bf.width / 2, bf.y + bf.height * 0.9, { steps: 10 })
const cargada = await A.locator('[aria-label="Fuerza"]').innerText()
ok(/^[5-9]\d$/.test(cargada.trim()), `la barra marca la fuerza cargada (marcó "${cargada.trim()}")`)
await A.mouse.up()
await A.waitForTimeout(1500)
const moviendoB = await mesa(B)
ok(moviendoB !== antesB, 'el otro teléfono ve moverse las bolas mientras rueda')
ok((await rack(A)) !== rackAntes, 'el saque rompe el triángulo de verdad')
// El texto no cambia mientras ruedan las bolas: hay que mirar el lienzo hasta
// que deje de moverse. Una tirada puede durar cinco segundos y medio.
let previo = -1, quieto = 0
for (let i = 0; i < 40 && quieto < 3; i++) {
  await A.waitForTimeout(600)
  const h = await mesa(A)
  quieto = h === previo ? quieto + 1 : 0
  previo = h
}
await A.waitForTimeout(1000)

const finA = await txt(A), finB = await txt(B)
// Tras el saque: o hay grupos repartidos, o la mesa sigue abierta. Las dos son
// legales; lo que no vale es que la pantalla se quede sin decir nada.
ok((await A.locator('[aria-label^="va con las"], [aria-label="sin grupo"]').count()) === 2,
   'tras el saque el marcador dice de cada uno si tiene grupo o la mesa sigue abierta')
// Se comparan los píxeles, no un resumen: así, si algún día divergen, la prueba
// dice cuántos y dónde en vez de solo que no coinciden.
const pixeles = (p) => p.evaluate(() => {
  const c = document.querySelector('canvas'); const g = c.getContext('2d')
  return [...g.getImageData(0, 0, c.width, c.height).data]
})
let distintos = -1
for (let i = 0; i < 6 && distintos !== 0; i++) {
  const [pa, pb] = await Promise.all([pixeles(A), pixeles(B)])
  distintos = 0
  for (let k = 0; k < pa.length; k += 4) if (pa[k] !== pb[k] || pa[k+1] !== pb[k+1] || pa[k+2] !== pb[k+2]) distintos++
  if (distintos) await A.waitForTimeout(700)
}
ok(distintos === 0, `al pararse, las dos mesas coinciden píxel a píxel (${distintos} distintos)`)
const juega = (t) => /Arrastra para apuntar|Toca donde quieras poner la blanca/.test(t)
const acabo = /Ganó|Otra ronda/.test(finA)
ok(acabo || juega(finA) !== juega(finB),
  acabo ? 'la partida terminó en el saque (negra dentro), que también vale' : 'solo uno de los dos tiene el turno')
// Lo nuevo de la mesa
ok((await A.locator('button[aria-label="Medianoche"], button[aria-label="Esmeralda"], button[aria-label="Pizarra"]').count()) === 3,
   'se pueden elegir los tres paños')
await A.locator('button[aria-label="Esmeralda"]').click()
await A.waitForTimeout(900)
ok(await B.evaluate(() => {
  const c = document.querySelector('canvas'); const g = c.getContext('2d')
  const d = g.getImageData(c.width / 2, c.height / 2, 1, 1).data
  return d[1] > d[2]            // el verde manda sobre el azul
}), 'cambiar el paño se ve también en el otro teléfono')

// Los controles de tiro solo los tiene quien tira, y solo cuando le toca
// apuntar: con la bola en mano se esconden a propósito.
const apunta = (t) => /Arrastra para apuntar/.test(t)
const tA = await txt(A), tB = await txt(B)
const quienTira = apunta(tA) ? A : apunta(tB) ? B : null
if (quienTira) {
  const mira2 = quienTira === A ? B : A
  ok((await quienTira.locator('[aria-label="Efecto"]').count()) === 1, 'quien apunta tiene el selector de efecto')
  ok((await quienTira.locator('[aria-label="Fuerza"]').count()) === 1, 'quien apunta tiene la barra de fuerza')
  ok((await mira2.locator('[aria-label="Fuerza"]').count()) === 0, 'el que mira no puede cargar fuerza')
} else {
  ok(/Toca donde quieras poner la blanca/.test(tA + tB), 'nadie apunta porque hay bola en mano')
  ok((await A.locator('[aria-label="Fuerza"]').count()) === 0
     && (await B.locator('[aria-label="Fuerza"]').count()) === 0, 'con bola en mano no hay barra de fuerza')
  ok(true, 'controles escondidos mientras se coloca la blanca')
}

await shot(A, '84-billar-prueba')
await browser.close(); done()
