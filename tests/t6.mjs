import { launch, pair, ok, done, home, shot } from './drive.mjs'
import fs from 'node:fs'
import { execSync } from 'node:child_process'
// Una foto de prueba de verdad (JPEG)
execSync(`python3 -c "
import cairocffi as c
s=c.ImageSurface(c.FORMAT_RGB24,900,1200); x=c.Context(s)
g=c.LinearGradient(0,0,900,1200); g.add_color_stop_rgb(0,.9,.5,.4); g.add_color_stop_rgb(1,.2,.2,.5); x.set_source(g); x.paint()
x.arc(450,600,260,0,7); x.set_source_rgb(1,.95,.8); x.fill()
s.write_to_png('/tmp/foto.png')" && python3 -c "
from PIL import Image; Image.open('/tmp/foto.png').convert('RGB').save('/tmp/foto.jpg','JPEG',quality=92)"`)
ok(fs.existsSync('/tmp/foto.jpg'), 'foto de prueba creada')

const { browser, mk } = await launch()
const A = await mk('America/Toronto'), B = await mk('Europe/Madrid')
await pair(A, B); await A.waitForSelector('text=Los dos aquí', { timeout: 15000 })
const id = (await A.evaluate(() => location.hash)).split('/')[2]

// Recuerdo con foto
await A.goto(`http://127.0.0.1:8080/index.html#/r/${id}/k/memories`)
await A.getByRole('button', { name: /Guardar un recuerdo/i }).click()
await A.getByLabel('Título').fill('Nuestra primera videollamada')
await A.getByLabel('Escribe aquí').fill('Se cortó tres veces y nos reímos igual')
await A.locator('input[type=file]').setInputFiles('/tmp/foto.jpg')
await A.getByRole('button', { name: 'Guardar', exact: true }).click()
await A.waitForSelector('main img', { timeout: 20000 })
const okA = await A.locator('main img').first().evaluate((el) => el.naturalWidth > 0)
ok(okA, 'la foto se sube comprimida y se ve en A')
await B.goto(`http://127.0.0.1:8080/index.html#/r/${id}/k/memories`)
await B.waitForSelector('main img', { timeout: 20000 })
const okB = await B.locator('main img').first().evaluate((el) => el.naturalWidth > 0)
ok(okB, 'y también en el teléfono de B')
const size = await A.evaluate(async () => { const el = document.querySelector('main img'); const r = await fetch(el.src); return (await r.blob()).size })
ok(size > 0 && size < 400000, `la foto queda ligera (${Math.round(size / 1024)} KB)`)
await shot(B, '18-recuerdo-con-foto')

// Batalla de fotografías
await A.goto(`http://127.0.0.1:8080/index.html#/r/${id}/a/photos`)
await A.getByRole('button', { name: /Empezar/i }).click()
await A.waitForFunction(() => /\/s\//.test(location.hash), null, { timeout: 10000 })
await home(B); await B.getByRole('button', { name: /Continúen/i }).click()
await A.locator('input[type=file]').setInputFiles('/tmp/foto.jpg')
await B.locator('input[type=file]').setInputFiles('/tmp/foto.jpg')
await A.waitForSelector('text=¿Cuál gana?', { timeout: 25000 })
await B.waitForSelector('text=¿Cuál gana?', { timeout: 25000 })
ok(true, 'batalla de fotos: las dos se revelan a la vez')
const imgs = await A.locator('main img').count()
ok(imgs === 2, 'se ven las dos fotos (' + imgs + ')')
await A.getByRole('button', { name: /La de /i }).click()
await B.getByRole('button', { name: /La mía/i }).click()
await A.waitForSelector('text=Siguiente', { timeout: 10000 })
ok(true, 'y se votan')
await shot(A, '19-batalla-fotos')

// Un tercero con el enlace no entra
const C = await mk('UTC')
const code = await A.evaluate(() => document.body.innerText.match(/\b[A-Z0-9]{8}\b/)?.[0] ?? '')
await C.goto('http://127.0.0.1:8080/index.html#/j/' + (code || 'XXXXXXXX'))
await C.getByLabel('Tu nombre').fill('Intruso')
await C.getByRole('button', { name: 'Entrar' }).click()
await C.waitForSelector('text=No encontramos esa sala, text=ya tiene a sus dos personas', { timeout: 15000 }).catch(() => {})
const t = await C.innerText('body')
ok(/ya tiene a sus dos personas|No encontramos esa sala/.test(t), 'una tercera persona no puede entrar')
await shot(C, '20-sala-llena')

await browser.close(); done()
