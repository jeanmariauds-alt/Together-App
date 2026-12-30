/**
 * La bomba, protocolo completo.
 *
 * Uno tiene el artefacto y el otro el manual. Nadie ve la pantalla del otro.
 *
 * Regla de oro de este archivo: **una regla se escribe una sola vez**. De la
 * misma lista salen el texto que lee el manual y la comprobación que decide si
 * el módulo se desarma. Así es imposible que el manual diga una cosa y el juego
 * espere otra, que es como se arruina un juego de estos.
 *
 * Todo se genera con una semilla compartida: los dos teléfonos ven exactamente
 * la misma bomba sin mandarse nada.
 */

export type Color = 'rojo' | 'azul' | 'amarillo' | 'blanco' | 'negro' | 'verde'
export const COLOR_HEX: Record<Color, string> = {
  rojo: '#e2566f', azul: '#7fa8ff', amarillo: '#ffc94d',
  blanco: '#f1eefb', negro: '#2b2545', verde: '#5ad39a',
}
export const CABLES_COLOR: Color[] = ['rojo', 'azul', 'amarillo', 'blanco', 'negro', 'verde']

export const GLIFOS = ['ancla', 'campana', 'rayo', 'nube', 'corona', 'pluma', 'llama', 'fantasma',
  'llave', 'hoja', 'luna', 'estrella', 'ojo', 'espiral', 'clavo', 'diente'] as const
export type Glifo = (typeof GLIFOS)[number]

export type Puerto = 'serie' | 'paralelo' | 'video' | 'audio' | 'red' | 'usb'
export const PUERTOS: Puerto[] = ['serie', 'paralelo', 'video', 'audio', 'red', 'usb']

// ————————————————————————— azar con semilla —————————————————————————
export const rng = (seed: number) => {
  let t = seed >>> 0
  return () => {
    t = (t + 0x6d2b79f5) >>> 0
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}
const elige = <T,>(r: () => number, a: readonly T[]) => a[Math.floor(r() * a.length)]
const baraja = <T,>(r: () => number, a: T[]) => {
  const c = [...a]
  for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [c[i], c[j]] = [c[j], c[i]] }
  return c
}

// ————————————————————————— la carcasa —————————————————————————
export interface Carcasa { serie: string; puertos: Puerto[]; pilas: number }

const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'   // sin I ni O, que se confunden al dictar
const VOCALES = 'AEU'

export function hacerCarcasa(r: () => number): Carcasa {
  let serie = ''
  for (let i = 0; i < 4; i++) serie += elige(r, LETRAS.split(''))
  serie += String(Math.floor(r() * 10)) + String(Math.floor(r() * 10))
  const puertos = baraja(r, PUERTOS).slice(0, Math.floor(r() * 4))
  return { serie, puertos, pilas: Math.floor(r() * 5) }
}

export const ultimoDigito = (c: Carcasa) => Number(c.serie[c.serie.length - 1])
export const serieImpar = (c: Carcasa) => ultimoDigito(c) % 2 === 1
export const serieVocal = (c: Carcasa) => [...c.serie].some((x) => VOCALES.includes(x))

// ————————————————————————— las reglas, una sola vez —————————————————————————
/**
 * Una regla es una condición y una respuesta. El manual imprime `dice` y el
 * juego evalúa `si`. Se recorren en orden y vale la primera que se cumple.
 */
export interface Regla<M> { dice: string; si: (m: M, c: Carcasa) => boolean; da: (m: M, c: Carcasa) => number }

export function resolver<M>(reglas: Regla<M>[], m: M, c: Carcasa): { idx: number; valor: number } {
  for (let i = 0; i < reglas.length; i++) if (reglas[i].si(m, c)) return { idx: i, valor: reglas[i].da(m, c) }
  // La última regla de cada lista es siempre un «en cualquier otro caso», así
  // que llegar aquí sería un fallo de escritura del propio manual.
  throw new Error('ninguna regla se cumple: el manual tiene un hueco')
}

// ————————————————————————— módulos —————————————————————————
export interface ModCables { kind: 'cables'; cables: Color[] }
export interface ModGlifos { kind: 'glifos'; muestra: Glifo[]; columna: number }
export interface ModBoton { kind: 'boton'; color: Color; palabra: string }
export interface ModMemoria { kind: 'memoria'; etapas: { pantalla: number; botones: number[] }[] }
export interface ModMorse { kind: 'morse'; palabra: string }
export interface ModClaves { kind: 'claves'; ruedas: string[][]; palabra: string }
export interface ModInterruptores { kind: 'interruptores'; estado: boolean[]; led: Color }
export interface ModCruzado { kind: 'cruzado'; fila: number; col: number; ventana: number }

export type Modulo = ModCables | ModGlifos | ModBoton | ModMemoria | ModMorse | ModClaves | ModInterruptores | ModCruzado
export type Tipo = Modulo['kind']

export const NOMBRE: Record<Tipo, string> = {
  cables: 'Cables', glifos: 'Teclado de glifos', boton: 'El botón', memoria: 'Memoria',
  morse: 'Morse', claves: 'Ruedas', interruptores: 'Interruptores', cruzado: 'Desarmado cruzado',
}

// ——— 1. Cables ———
const cuenta = (m: ModCables, c: Color) => m.cables.filter((x) => x === c).length
export const REGLAS_CABLES: Regla<ModCables>[] = [
  { dice: 'Si hay exactamente un cable rojo y ningún azul, corta ese rojo.',
    si: (m) => cuenta(m, 'rojo') === 1 && cuenta(m, 'azul') === 0,
    da: (m) => m.cables.indexOf('rojo') },
  { dice: 'Si el último cable es negro y el número de serie acaba en impar, corta el primero.',
    si: (m, c) => m.cables[m.cables.length - 1] === 'negro' && serieImpar(c),
    da: () => 0 },
  { dice: 'Si hay más amarillos que azules, corta el último amarillo.',
    si: (m) => cuenta(m, 'amarillo') > cuenta(m, 'azul'),
    da: (m) => m.cables.lastIndexOf('amarillo') },
  { dice: 'Si hay tres o más blancos, corta el segundo cable.',
    si: (m) => cuenta(m, 'blanco') >= 3,
    da: () => 1 },
  { dice: 'Si hay algún verde y la bomba tiene dos pilas o más, corta el verde.',
    si: (m, c) => cuenta(m, 'verde') > 0 && c.pilas >= 2,
    da: (m) => m.cables.indexOf('verde') },
  { dice: 'Si hay exactamente seis cables y ninguno es rojo, corta el cuarto.',
    si: (m) => m.cables.length === 6 && cuenta(m, 'rojo') === 0,
    da: () => 3 },
  { dice: 'Si el primer cable es azul, corta el último.',
    si: (m) => m.cables[0] === 'azul',
    da: (m) => m.cables.length - 1 },
  { dice: 'En cualquier otro caso, corta el cable del medio (el de abajo si son pares).',
    si: () => true,
    da: (m) => Math.floor((m.cables.length - 1) / 2) },
]

// ——— 3. El botón ———
export const PALABRAS_BOTON = ['DETENER', 'AHORA', 'ESPERA', 'LISTO', 'PULSA', 'NUNCA']
/** 0 = tocar y soltar; 1..9 = mantener y soltar cuando el último dígito del reloj sea ese. */
export const REGLAS_BOTON: Regla<ModBoton>[] = [
  { dice: 'Botón rojo con la palabra ESPERA: tócalo y suéltalo.',
    si: (m) => m.color === 'rojo' && m.palabra === 'ESPERA', da: () => 0 },
  { dice: 'Botón blanco y tres pilas o más: mantén y suelta cuando el reloj acabe en 1.',
    si: (m, c) => m.color === 'blanco' && c.pilas >= 3, da: () => 1 },
  { dice: 'La palabra NUNCA: tócalo y suéltalo, diga lo que diga el color.',
    si: (m) => m.palabra === 'NUNCA', da: () => 0 },
  { dice: 'Botón azul: mantén y suelta cuando el reloj acabe en 4.',
    si: (m) => m.color === 'azul', da: () => 4 },
  { dice: 'Si hay puerto de vídeo: mantén y suelta cuando el reloj acabe en 7.',
    si: (_m, c) => c.puertos.includes('video'), da: () => 7 },
  { dice: 'Botón amarillo: mantén y suelta cuando el reloj acabe en 5.',
    si: (m) => m.color === 'amarillo', da: () => 5 },
  { dice: 'Si el número de serie lleva alguna vocal: tócalo y suéltalo.',
    si: (_m, c) => serieVocal(c), da: () => 0 },
  { dice: 'En cualquier otro caso: mantén y suelta cuando el reloj acabe en el último dígito del número de serie.',
    si: () => true, da: (_m, c) => ultimoDigito(c) },
]

// ——— 7. Interruptores ———
/** Devuelve la máscara de 4 bits que hay que dejar puesta. */
export const REGLAS_INTERRUPTORES: Regla<ModInterruptores>[] = [
  { dice: 'LED verde: déjalos todos abajo.', si: (m) => m.led === 'verde', da: () => 0b0000 },
  { dice: 'LED rojo y puerto serie: deja arriba el primero y el tercero.',
    si: (m, c) => m.led === 'rojo' && c.puertos.includes('serie'), da: () => 0b0101 },
  { dice: 'LED rojo sin puerto serie: deja arriba el segundo y el cuarto.',
    si: (m) => m.led === 'rojo', da: () => 0b1010 },
  { dice: 'LED amarillo y número de serie impar: déjalos todos arriba.',
    si: (m, c) => m.led === 'amarillo' && serieImpar(c), da: () => 0b1111 },
  { dice: 'LED amarillo con serie par: deja arriba solo el cuarto.',
    si: (m) => m.led === 'amarillo', da: () => 0b1000 },
  { dice: 'LED azul con puerto paralelo: deja arriba los dos del medio.',
    si: (m, c) => m.led === 'azul' && c.puertos.includes('paralelo'), da: () => 0b0110 },
  { dice: 'LED azul sin puerto paralelo: deja arriba solo el primero.',
    si: (m) => m.led === 'azul', da: () => 0b0001 },
  { dice: 'En cualquier otro caso: deja arriba el primero y el segundo.',
    si: () => true, da: () => 0b0011 },
]

// ——— 2. Teclado de glifos ———
export const COLUMNAS: Glifo[][] = [
  ['estrella', 'luna', 'rayo', 'llave', 'hoja', 'campana'],
  ['llama', 'ancla', 'corona', 'nube', 'fantasma', 'pluma'],
  ['llave', 'fantasma', 'estrella', 'campana', 'llama', 'nube'],
  ['ojo', 'espiral', 'luna', 'clavo', 'corona', 'diente'],
  ['diente', 'rayo', 'ojo', 'hoja', 'espiral', 'ancla'],
  ['clavo', 'pluma', 'diente', 'llave', 'ojo', 'llama'],
]

// ——— 4. Memoria ———
/** Lo que hay que hacer en cada etapa. El manual imprime esta misma lista. */
export const PASOS_MEMORIA = [
  'Etapa 1: pulsa el botón que está en la posición que marca la pantalla.',
  'Etapa 2: pulsa el botón que lleva la misma etiqueta que pulsaste en la etapa 1.',
  'Etapa 3: pulsa el botón que está en la misma posición que pulsaste en la etapa 2.',
  'Etapa 4: pulsa el botón que lleva la misma etiqueta que pulsaste en la etapa 2.',
]

// ——— 5. Morse ———
export const MORSE: Record<string, string> = {
  a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..',
  j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.',
  s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..',
}
/** Palabra → las tres cifras que hay que marcar. Treinta palabras, ninguna repetida. */
export const FRECUENCIAS: Record<string, string> = {
  casa: '312', nieve: '505', barco: '147', fuego: '820', tigre: '663', pluma: '974',
  lirio: '238', cobre: '451', norte: '786', vidrio: '019', salto: '592', humo: '365',
  grito: '628', nube: '703', rama: '841', torre: '276', vela: '934', pozo: '157',
  lazo: '480', sal: '613', duna: '729', faro: '082', hielo: '345', musgo: '568',
  raiz: '891', seda: '204', trigo: '437', vino: '750', zorro: '126', brisa: '983',
}

// ——— 6. Ruedas ———
/** Treinta y dos palabras de cinco letras. Cada rueda ofrece seis opciones. */
export const CLAVES = ['ancla', 'brisa', 'cable', 'dardo', 'enano', 'farol', 'globo', 'hueso',
  'islas', 'junco', 'lazos', 'manto', 'nieve', 'ocaso', 'panal', 'queso', 'rombo', 'salto',
  'tigre', 'valle', 'yunta', 'zorro', 'barco', 'cesto', 'duelo', 'fruto', 'gorra', 'hilos',
  'lento', 'minas', 'pluma', 'techo']

// ——— 8. Desarmado cruzado ———
/** Tabla cifrada: el del manual lee fila y columna y canta la letra. */
export const TABLA_CRUZADA: string[][] = [
  ['K', 'R', 'T', 'M', 'B', 'Z'],
  ['P', 'D', 'L', 'X', 'N', 'F'],
  ['V', 'S', 'G', 'C', 'H', 'Q'],
  ['J', 'W', 'Y', 'B', 'K', 'R'],
  ['N', 'T', 'P', 'Z', 'D', 'M'],
  ['C', 'L', 'X', 'F', 'S', 'G'],
]

// ————————————————————————— generar una bomba —————————————————————————
export const TIPOS: Tipo[] = ['cables', 'glifos', 'boton', 'memoria', 'morse', 'claves', 'interruptores', 'cruzado']

export interface Nivel {
  n: number; nombre: string; segundos: number; modulos: number; fallos: number
  /** Cada cuántos módulos resueltos se cambian los papeles. 0 = nunca. */
  relevo: number
  /** Puntos al desactivarla y bonus si no hay ningún fallo. */
  puntos: number; bonus: number
}
export const NIVELES: Nivel[] = [
  { n: 1, nombre: 'Recluta', segundos: 270, modulos: 3, fallos: 3, relevo: 0, puntos: 25, bonus: 5 },
  { n: 2, nombre: 'Operativo', segundos: 240, modulos: 4, fallos: 2, relevo: 0, puntos: 40, bonus: 10 },
  { n: 3, nombre: 'Demoliciones', segundos: 210, modulos: 5, fallos: 2, relevo: 3, puntos: 60, bonus: 15 },
  { n: 4, nombre: 'Negro', segundos: 180, modulos: 6, fallos: 2, relevo: 3, puntos: 85, bonus: 20 },
  { n: 5, nombre: 'Omega', segundos: 150, modulos: 7, fallos: 1, relevo: 2, puntos: 120, bonus: 25 },
]

export interface Bomba { carcasa: Carcasa; modulos: Modulo[]; nivel: number }

function hacerModulo(r: () => number, tipo: Tipo): Modulo {
  switch (tipo) {
    case 'cables': {
      const n = 3 + Math.floor(r() * 4)
      return { kind: 'cables', cables: Array.from({ length: n }, () => elige(r, CABLES_COLOR)) }
    }
    case 'glifos': {
      const columna = Math.floor(r() * COLUMNAS.length)
      const pool = [...COLUMNAS[columna]]
      const muestra: Glifo[] = []
      for (let k = 0; k < 4; k++) muestra.push(pool.splice(Math.floor(r() * pool.length), 1)[0])
      return { kind: 'glifos', muestra, columna }
    }
    case 'boton':
      return { kind: 'boton', color: elige(r, ['rojo', 'azul', 'amarillo', 'blanco', 'negro'] as Color[]), palabra: elige(r, PALABRAS_BOTON) }
    case 'memoria': {
      const etapas = Array.from({ length: 4 }, () => ({
        pantalla: 1 + Math.floor(r() * 4),
        botones: baraja(r, [1, 2, 3, 4]),
      }))
      return { kind: 'memoria', etapas }
    }
    case 'morse':
      return { kind: 'morse', palabra: elige(r, Object.keys(FRECUENCIAS)) }
    case 'claves': {
      const palabra = elige(r, CLAVES)
      const ruedas = [...palabra].map((letra) => {
        const otras = baraja(r, 'abcdefghilmnoprstuvyz'.split('').filter((x) => x !== letra)).slice(0, 5)
        return baraja(r, [letra, ...otras])
      })
      return { kind: 'claves', ruedas, palabra }
    }
    case 'interruptores':
      return { kind: 'interruptores', estado: Array.from({ length: 4 }, () => r() < 0.5), led: elige(r, ['verde', 'rojo', 'amarillo', 'azul', 'blanco'] as Color[]) }
    case 'cruzado':
      return { kind: 'cruzado', fila: Math.floor(r() * 6), col: Math.floor(r() * 6), ventana: 55 + Math.floor(r() * 16) }
  }
}

export function hacerBomba(semilla: number, nivel: number): Bomba {
  const r = rng(semilla)
  const cfg = NIVELES[Math.max(0, Math.min(NIVELES.length - 1, nivel - 1))]
  const carcasa = hacerCarcasa(r)

  // Primero uno de cada tipo sencillo, luego se completa; nunca dos iguales
  // salvo que el nivel pida más módulos que tipos hay.
  const faciles: Tipo[] = ['cables', 'glifos', 'boton', 'memoria']
  const dificiles: Tipo[] = ['morse', 'claves', 'interruptores', 'cruzado']
  const bolsa = nivel <= 2 ? baraja(r, faciles) : baraja(r, [...faciles, ...dificiles])
  const tipos: Tipo[] = []
  while (tipos.length < cfg.modulos) {
    if (!bolsa.length) bolsa.push(...baraja(r, TIPOS))
    tipos.push(bolsa.shift()!)
  }
  // El cruzado solo a partir del nivel 4, y como mucho uno
  // El desarmado cruzado solo a partir del nivel 4, y como mucho uno por bomba.
  let hayCruzado = false
  const finales = tipos.map((t) => {
    if (t !== 'cruzado') return t
    if (nivel < 4 || hayCruzado) return 'claves' as Tipo
    hayCruzado = true
    return t
  })
  return { carcasa, modulos: finales.map((t) => hacerModulo(r, t)), nivel }
}

// ————————————————————————— la respuesta correcta —————————————————————————
export type Respuesta =
  | { kind: 'cables'; corta: number; regla: number }
  | { kind: 'glifos'; orden: Glifo[] }
  | { kind: 'boton'; soltarEn: number; regla: number }
  | { kind: 'memoria'; pulsa: number[] }
  | { kind: 'morse'; cifras: string }
  | { kind: 'claves'; palabra: string }
  | { kind: 'interruptores'; mascara: number; regla: number }
  | { kind: 'cruzado'; letra: string }

export function respuesta(m: Modulo, c: Carcasa): Respuesta {
  switch (m.kind) {
    case 'cables': { const { idx, valor } = resolver(REGLAS_CABLES, m, c); return { kind: 'cables', corta: valor, regla: idx } }
    case 'boton': { const { idx, valor } = resolver(REGLAS_BOTON, m, c); return { kind: 'boton', soltarEn: valor, regla: idx } }
    case 'interruptores': { const { idx, valor } = resolver(REGLAS_INTERRUPTORES, m, c); return { kind: 'interruptores', mascara: valor, regla: idx } }
    case 'glifos': {
      const col = COLUMNAS[m.columna]
      return { kind: 'glifos', orden: [...m.muestra].sort((a, b) => col.indexOf(a) - col.indexOf(b)) }
    }
    case 'memoria': {
      // Las cuatro instrucciones están en PASOS_MEMORIA, que es también lo que
      // imprime el manual: no pueden decir cosas distintas.
      const pulsados: number[] = []
      const etiquetas: number[] = []
      m.etapas.forEach((e, i) => {
        let pos: number
        if (i === 0) pos = e.pantalla
        else if (i === 1) pos = e.botones.indexOf(etiquetas[0]) + 1
        else if (i === 2) pos = pulsados[1]
        else pos = e.botones.indexOf(etiquetas[1]) + 1
        pos = Math.max(1, Math.min(4, pos))
        pulsados.push(pos)
        etiquetas.push(e.botones[pos - 1])
      })
      return { kind: 'memoria', pulsa: pulsados }
    }
    case 'morse': return { kind: 'morse', cifras: FRECUENCIAS[m.palabra] }
    case 'claves': return { kind: 'claves', palabra: m.palabra }
    case 'cruzado': return { kind: 'cruzado', letra: TABLA_CRUZADA[m.fila][m.col] }
  }
}
