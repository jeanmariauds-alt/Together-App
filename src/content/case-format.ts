/**
 * Formato de los misterios de teléfono.
 *
 * Idea: cada participante registra una fuente distinta (el teléfono y la copia del ordenador).
 * Nada es lineal: se navega libremente, y lo que aparece depende de las «fichas» que ya tengan.
 *
 * - `gives`  : fichas que otorga leer algo.
 * - `needs`  : fichas necesarias para que algo aparezca.
 * - `locks`  : códigos que hay que deducir; la pista para adivinarlos suele estar en el OTRO lado.
 * - `links`  : cruces. Dos hallazgos que por separado no dicen nada y juntos abren una puerta.
 * - `red`    : callejones sin salida. Parecen culpables y tienen explicación inocente,
 *              que solo se revela en el repaso final.
 */
export type Side = 1 | 2
export type AppIcon = 'mensajes' | 'fotos' | 'llamadas' | 'banca' | 'notas' | 'correo' | 'calendario'
  | 'mapa' | 'album' | 'facturas' | 'insta' | 'snap' | 'musica' | 'salud'
  // Sitios y objetos, para los casos que no pasan en un teléfono
  | 'radio' | 'libro' | 'panel' | 'llaves' | 'barra' | 'barco' | 'registro' | 'herramientas'
  | 'escenario' | 'consola' | 'camerino' | 'camaras' | 'taquilla' | 'joya'
  | 'planta' | 'termostato' | 'cocina' | 'botiquin' | 'camino' | 'reloj' | 'puerta' | 'gente'

export interface CaseApp { id: string; name: string; icon: AppIcon; side: Side; lock?: string; badge?: string }
/** `de` es quien escribe: 'el' es el dueño del aparato. */
export type Bubble = { de: 'el' | 'ella'; t: string; h?: string; foto?: string }

export interface Entry {
  id: string; app: string; title: string; when?: string; side: Side
  /** Cara de quien escribe, para la lista y la cabecera del chat. */
  cara?: string
  /** Cómo se pinta. Por defecto: texto, o chat si trae burbujas. */
  como?: 'texto' | 'chat' | 'foto' | 'rejilla' | 'audio' | 'correo' | 'apunte' | 'movimientos'
  text?: string; chat?: Bubble[]; pic?: string
  /** rejilla: varias fotos; al tocar una se abre. */
  fotos?: { src: string; pie?: string; da?: string }[]
  /** audio: lo que dura y lo que ve el OTRO mientras suena. */
  segundos?: number; transcripcion?: string[]
  /** correo: de quién y asunto. */
  de?: string; asunto?: string
  /** movimientos: líneas de banco. */
  apuntes?: { fecha: string; concepto: string; importe: string }[]
  needs?: string[]; gives?: string[]; red?: string
}

export interface Lock {
  id: string; app: string; prompt: string; hint: string; answer: string[]; gives: string[]
  /** Quién escribe el código. Si falta, lo escribe quien tiene la app.
   *  Puesto al revés, uno lee la pista y el otro teclea: hay que hablar. */
  tecleaEl?: Side
}
export interface Link { id: string; needs: string[]; title: string; text: string; gives?: string[] }
export interface Verdict { id: string; q: string; options: string[]; right: number; why: string }
export interface PhoneCase {
  id: string; title: string; tagline: string; minutes: number
  intro: string; brief: Record<Side, string>
  /** Cómo se llama lo que tiene delante cada uno. Por defecto, teléfono y portátil. */
  escena?: Record<Side, string>
  /** Un caso que pasa en un teléfono enseña la hora arriba; los demás, no. */
  reloj?: boolean
  apps: CaseApp[]; entries: Entry[]; locks: Lock[]; links: Link[]; verdicts: Verdict[]
  closing: string
}

/** Revisa que un caso se pueda terminar: todo alcanzable y sin fichas que nadie da. */
export function auditCase(c: PhoneCase) {
  const problems: string[] = []
  const given = new Set<string>()
  for (const e of c.entries) {
    e.gives?.forEach((g) => given.add(g))
    e.fotos?.forEach((f) => { if (f.da) given.add(f.da) })   // las fotos de una rejilla también dan fichas
  }
  for (const l of c.locks) l.gives.forEach((g) => given.add(g))
  for (const l of c.links) l.gives?.forEach((g) => given.add(g))
  const needed = new Set<string>()
  for (const e of c.entries) e.needs?.forEach((n) => needed.add(n))
  for (const l of c.links) l.needs.forEach((n) => needed.add(n))
  for (const n of needed) if (!given.has(n)) problems.push(`nadie entrega la ficha «${n}»`)
  for (const e of c.entries) if (!c.apps.some((a) => a.id === e.app)) problems.push(`la entrada «${e.id}» vive en una app que no existe: ${e.app}`)
  for (const a of c.apps) if (a.lock && !c.locks.some((l) => l.id === a.lock)) problems.push(`la app «${a.id}» pide un candado que no existe`)
  for (const l of c.locks) if (!c.apps.some((a) => a.id === l.app)) problems.push(`el candado «${l.id}» no cuelga de ninguna app`)
  // Simulación: ir abriendo todo lo alcanzable hasta que no aparezca nada nuevo
  const have = new Set<string>()
  for (let paso = 0; paso < 40; paso++) {
    const antes = have.size
    for (const e of c.entries) if ((e.needs ?? []).every((n) => have.has(n))) {
      e.gives?.forEach((g) => have.add(g))
      e.fotos?.forEach((f) => { if (f.da) have.add(f.da) })
    }
    for (const l of c.locks) if (have.has('__' + l.id) || true) l.gives.forEach((g) => have.add(g))
    for (const l of c.links) if (l.needs.every((n) => have.has(n))) l.gives?.forEach((g) => have.add(g))
    if (have.size === antes) break
  }
  for (const e of c.entries) if ((e.needs ?? []).some((n) => !have.has(n))) problems.push(`la entrada «${e.id}» nunca llega a verse`)
  for (const l of c.links) if (l.needs.some((n) => !have.has(n))) problems.push(`el cruce «${l.id}» nunca se puede hacer`)
  const porLado = (s: Side) => c.entries.filter((e) => e.side === s).length
  if (porLado(1) < 8 || porLado(2) < 8) problems.push('un lado tiene muy poco que mirar')
  if (!c.entries.some((e) => e.red)) problems.push('no hay ningún callejón sin salida')
  return problems
}
