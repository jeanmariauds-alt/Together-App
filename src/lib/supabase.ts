import { createClient, type SupabaseClient } from '@supabase/supabase-js'

declare global { interface Window { TOGETHER_CONFIG?: { supabaseUrl?: string; supabaseKey?: string } } }

const url = (window.TOGETHER_CONFIG?.supabaseUrl || import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/(rest\/v1\/?)?$/, '')
const key = (window.TOGETHER_CONFIG?.supabaseKey || import.meta.env.VITE_SUPABASE_KEY || '').trim()

function isSecretKey(k: string) {
  if (k.startsWith('sb_secret_')) return true
  try { return JSON.parse(atob(k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'service_role' } catch { return false }
}

export const configProblem: 'missing' | 'secret' | null =
  !url || !key || !/^https?:\/\//.test(url) ? 'missing' : isSecretKey(key) ? 'secret' : null

/** Algunos navegadores dentro de apps (Snapchat, Instagram, TikTok) bloquean el
 *  almacenamiento. Si pasa, la sesión vive solo mientras la página esté abierta,
 *  pero al menos la sala funciona. */
function hacerAlmacen() {
  try {
    const k = '__t_probe'
    window.localStorage.setItem(k, '1'); window.localStorage.removeItem(k)
    return { libre: true, store: window.localStorage as unknown as Storage }
  } catch {
    const mem = new Map<string, string>()
    return { libre: false, store: {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => { mem.set(k, v) },
      removeItem: (k: string) => { mem.delete(k) },
    } as unknown as Storage }
  }
}
const almacen = hacerAlmacen()
/** true si el navegador no deja guardar nada entre visitas. */
export const sinMemoria = !almacen.libre
/** Navegador incrustado dentro de otra app: ahí la sesión suele perderse. */
export const dentroDeApp = /Snapchat|Instagram|FBAN|FBAV|FB_IAB|TikTok|Line\/|Twitter|MicroMessenger|Pinterest/i.test(navigator.userAgent)

export const sb: SupabaseClient = configProblem
  ? (null as unknown as SupabaseClient)
  : createClient(url, key, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storage: almacen.store },
      realtime: { params: { eventsPerSecond: 25 } },
    })

let signing: Promise<void> | null = null
/** Identidad anónima y persistente: no hay cuentas, correos ni contraseñas.
 *  Varias llamadas a la vez comparten el mismo intento; al terminar se vuelve a
 *  comprobar, porque hay navegadores que pierden la sesión por el camino. */
export function ensureUser(): Promise<void> {
  if (!signing) {
    const intento = (async () => {
      const { data } = await sb.auth.getSession()
      if (data.session) return
      const { error } = await sb.auth.signInAnonymously()
      if (error) throw error
    })()
    signing = intento
    void intento.catch(() => {}).then(() => { if (signing === intento) signing = null })
  }
  return signing
}

const sinSesion = (m: string) => /permission denied|jwt|not authenticated|invalid claim|401/i.test(m)

export async function rpc<T = unknown>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  await ensureUser()
  let { data, error } = await sb.rpc(fn, args)
  if (error && sinSesion(error.message ?? '')) {
    // La sesión se perdió: entrar de nuevo y reintentar una vez.
    signing = null
    await sb.auth.signOut({ scope: 'local' }).catch(() => {})
    await ensureUser()
    ;({ data, error } = await sb.rpc(fn, args))
  }
  if (error) throw error
  return data as T
}

const MESSAGES: Record<string, string> = {
  not_found: 'No encontramos esa sala. Revisa que el código esté completo.',
  room_full: 'Esa sala ya tiene a sus dos personas. Si es la tuya, entra con tu código de recuperación.',
  too_many_attempts: 'Demasiados intentos seguidos. Espera 10 minutos y vuelve a probar.',
  bad_name: 'Escribe tu nombre para entrar.',
  too_many_rooms: 'Ya participas en 10 salas. Sal de alguna para crear otra.',
  already_inside: 'Este teléfono ya ocupa el otro lugar de esa sala.',
  no_auth: 'No se pudo iniciar tu sesión. Recarga la página.',
}
export function explain(e: unknown): string {
  const raw = typeof e === 'string' ? e : ((e as Error)?.message ?? '')
  if (MESSAGES[raw]) return MESSAGES[raw]
  if (/anonymous/i.test(raw)) return 'Falta activar “Anonymous sign-ins” en Supabase (Authentication > Sign In / Providers).'
  if (/could not find the function|schema cache|does not exist/i.test(raw)) return 'Falta ejecutar supabase/schema.sql en el SQL Editor de Supabase.'
  if (/fetch|network|load failed/i.test(raw)) return 'Sin conexión con el servidor. Revisa tu internet e inténtalo de nuevo.'
  if (/rate limit/i.test(raw)) return 'Demasiadas entradas desde esta red. Espera un rato e inténtalo de nuevo.'
  if (/invalid api key/i.test(raw)) return 'La clave de Supabase en config.js no es válida.'
  if (/permission denied|jwt|not authenticated/i.test(raw))
    return dentroDeApp
      ? 'Este navegador dentro de la app no deja guardar la sesión. Abre el enlace en Safari o Chrome: toca ••• y elige “Abrir en el navegador”.'
      : 'No se pudo iniciar tu sesión en este navegador. Prueba a recargar, o ábrelo en Safari o Chrome sin modo privado.'
  return 'Algo no se pudo guardar. Inténtalo de nuevo.'
}
