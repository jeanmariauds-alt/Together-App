/** Almacenamiento local tolerante a fallos (Safari privado puede lanzar errores). */
export const store = {
  get<T>(key: string, fallback: T): T {
    try { const v = localStorage.getItem('tg:' + key); return v == null ? fallback : JSON.parse(v) } catch { return fallback }
  },
  set(key: string, value: unknown) { try { localStorage.setItem('tg:' + key, JSON.stringify(value)) } catch { /* sin espacio */ } },
}

export function shuffle<T>(list: readonly T[]): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

/** Elige n elementos dando prioridad a los que este teléfono aún no ha visto. */
/** Lo que la pareja ya jugó. Vive en la sala, así que vale para los dos teléfonos. */
export interface Memoria { seen: Record<string, string[]>; remember: (bank: string, ids: string[]) => void }

export function pickFresh<T>(list: readonly T[], n: number, bank: string, id: (t: T) => string, mem?: Memoria): T[] {
  let seen = mem ? (mem.seen[bank] ?? []) : store.get<string[]>('seen:' + bank, [])
  let fresh = shuffle(list.filter((x) => !seen.includes(id(x).slice(0, 28))))
  if (fresh.length < n) { seen = []; const ids = new Set(fresh.map(id)); fresh = [...fresh, ...shuffle(list.filter((x) => !ids.has(id(x))))] }
  const out = fresh.slice(0, n)
  const ids = out.map((x) => id(x).slice(0, 28))
  if (mem) mem.remember(bank, ids)
  else store.set('seen:' + bank, [...seen, ...ids].slice(-150))
  return out
}

/** Generador con semilla: ambos teléfonos obtienen exactamente lo mismo. */
export function seeded(seed: number) {
  let t = seed >>> 0
  return () => { t = (t + 0x6d2b79f5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296 }
}
export const newSeed = () => Math.floor(Math.random() * 2 ** 31)

export const normalize = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ ]/g, ' ').replace(/\b(el|la|los|las|un|una|unos|unas|the|a)\b/g, ' ').replace(/\s+/g, ' ').trim()

function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    row = next
  }
  return row[b.length]
}
/** Compara respuestas escritas perdonando acentos, artículos y pequeños errores. */
export function sameAnswer(guess: string, ...answers: string[]) {
  const g = normalize(guess)
  if (!g) return false
  return answers.some((x) => { const a = normalize(x); return g === a || (a.length > 4 && distance(g, a) <= (a.length > 9 ? 2 : 1)) })
}

export const fmtDate = (d: string | number | Date, o: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) => new Date(d).toLocaleDateString('es', o)
/** Fecha "AAAA-MM-DD" interpretada en la hora local, sin saltos de día. */
export const localDay = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()) }
export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const daysUntil = (d: Date) => Math.round((d.getTime() - today().getTime()) / 864e5)
export function nextOccurrence(date: string, yearly: boolean) {
  const d = localDay(date)
  if (!yearly) return d
  const now = today()
  const at = (y: number) => { const x = new Date(y, d.getMonth(), d.getDate()); return x.getMonth() === d.getMonth() ? x : new Date(y, d.getMonth() + 1, 0) }
  return at(now.getFullYear()) >= now ? at(now.getFullYear()) : at(now.getFullYear() + 1)
}
/** «hace 5 min», «hace 3 h», «ayer»… en palabras. */
export function since(at: string | number | Date) {
  const ms = Date.now() - new Date(at).getTime()
  const m = Math.round(ms / 60000)
  if (m < 2) return 'hace un momento'
  if (m < 60) return `hace ${m} min`
  const h = Math.round(m / 60)
  if (h < 24) return `hace ${h} h`
  const d = Math.round(h / 24)
  return d === 1 ? 'ayer' : `hace ${d} días`
}

export const clockIn = (tz: string, at: number) => { try { return new Date(at).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz }) } catch { return '' } }
export const mmss = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }

export async function shareOrCopy(text: string, url?: string): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  if (navigator.share) {
    try { await navigator.share(url ? { text, url } : { text }); return 'shared' } catch (e) { if ((e as Error).name === 'AbortError') return 'cancelled' }
  }
  return (await copy(url ? `${text} ${url}` : text)) ? 'copied' : 'failed'
}
export async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); return true } catch {
    const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'
    document.body.append(t); t.select()
    let ok = false
    try { ok = document.execCommand('copy') } catch { /* no disponible */ }
    t.remove(); return ok
  }
}

export function navigate(path: string, replace = false) {
  const url = '#' + path
  if (replace) { history.replaceState(null, '', url); window.dispatchEvent(new HashChangeEvent('hashchange')) } else location.hash = url
}
