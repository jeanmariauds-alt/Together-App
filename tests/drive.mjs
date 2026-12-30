import { chromium } from 'playwright-core'
import fs from 'node:fs'

export const CHROME = process.env.CHROME_PATH || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'
export const SITE = 'http://127.0.0.1:8080/index.html'
export const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'es-ES', timezoneId: 'America/Toronto' }
fs.mkdirSync('./shots', { recursive: true })

let pass = 0, fail = 0
export const ok = (c, m) => { c ? pass++ : fail++; console.log((c ? '  OK    ' : '  FALLA ') + m) }
export const done = () => { console.log(`\n${pass} bien, ${fail} mal`); if (fail) process.exitCode = 1 }
export const shot = (p, name) => p.screenshot({ path: `./shots/${name}.png` })

export async function launch() {
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-dev-shm-usage'] })
  const mk = async (tz) => {
    const ctx = await browser.newContext({ ...PHONE, timezoneId: tz })
    const page = await ctx.newPage()
    page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/.test(m.text())) console.log('    [consola]', m.text().slice(0, 200)) })
    if (process.env.CONSOLA) page.on('console', (m) => console.log('    [consola]', m.text().slice(0,200)))
    page.on('pageerror', (e) => console.log('    [error de página]', String(e).slice(0, 300)))
    return page
  }
  return { browser, mk }
}

/** Crea la sala en el teléfono A y mete al teléfono B con el enlace. */
export async function pair(A, B, nameA = 'Ana', nameB = 'Luis') {
  await A.goto(SITE); await A.getByLabel('Tu nombre').fill(nameA)
  await A.getByRole('button', { name: 'Crear nuestra sala' }).click()
  await A.waitForFunction(() => location.hash.startsWith('#/r/'), null, { timeout: 15000 })
  const code = await A.locator('b.tracking-widest').first().innerText()
  await B.goto(SITE + '#/j/' + code)
  await B.getByLabel('Tu nombre').fill(nameB)
  await B.getByRole('button', { name: 'Entrar' }).click()
  await B.waitForFunction(() => location.hash.startsWith('#/r/'), null, { timeout: 15000 })
  await Promise.all([A, B].map((p) => p.waitForSelector('text=Nuestra sala', { timeout: 20000 })))
  return code
}

export const home = (p) => p.locator('nav').getByRole('button', { name: 'Inicio' }).click()
export async function openActivity(p, cat, title) {
  await home(p)
  await p.getByRole('button', { name: new RegExp(cat, 'i') }).first().click()
  await p.getByRole('button', { name: new RegExp(title, 'i') }).first().click()
}
