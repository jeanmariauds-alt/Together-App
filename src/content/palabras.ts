/**
 * Palabras para la sopa y los anagramas.
 *
 * Están escritas a mano y comprobadas contra un diccionario, en vez de sacadas
 * de una lista enorme: un juego que acepta «abicharan» no divierte a nadie.
 */

export interface Tema { nombre: string; palabras: string[] }

/** Para la sopa: de cinco a nueve letras, sin tildes ni eñes para que la rejilla sea legible. */
export const TEMAS: Tema[] = [
  { nombre: 'Cosas de casa', palabras: ['ALMOHADA', 'VENTANA', 'ESPEJO', 'MANTA', 'CUCHARA', 'ESCALERA', 'ARMARIO', 'LAMPARA', 'SILLON', 'CORTINA', 'NEVERA', 'ALFOMBRA', 'TERRAZA', 'CAJON', 'LLAVE'] },
  { nombre: 'Para comer', palabras: ['NARANJA', 'QUESO', 'TOMATE', 'HELADO', 'PIMIENTA', 'LENTEJAS', 'SANDIA', 'CHOCOLATE', 'ACEITE', 'GALLETA', 'CEREZA', 'PLATANO', 'ALMENDRA', 'CANELA', 'PESCADO'] },
  { nombre: 'Animales', palabras: ['BALLENA', 'CONEJO', 'TORTUGA', 'CABALLO', 'ARDILLA', 'DELFIN', 'PALOMA', 'ZORRO', 'LAGARTO', 'MARIPOSA', 'ERIZO', 'PINGUINO', 'CAMELLO', 'GAVIOTA', 'LOBO'] },
  { nombre: 'Viajes', palabras: ['MALETA', 'ANDEN', 'FRONTERA', 'PUERTO', 'BRUJULA', 'HOTEL', 'SENDERO', 'BILLETE', 'ADUANA', 'CRUCERO', 'MOCHILA', 'ISLA', 'DESIERTO', 'PASAPORTE', 'ESTACION'] },
  { nombre: 'Naturaleza', palabras: ['TORMENTA', 'ARENA', 'BOSQUE', 'NIEBLA', 'RELAMPAGO', 'MAREA', 'VOLCAN', 'RAIZ', 'CASCADA', 'ROCIO', 'PRADERA', 'ESTRELLA', 'PANTANO', 'GRANIZO', 'MUSGO'] },
  { nombre: 'Nosotros', palabras: ['ABRAZO', 'CARINO', 'RECUERDO', 'PROMESA', 'DISTANCIA', 'LLAMADA', 'SONRISA', 'REGALO', 'VIAJE', 'CARTA', 'MIRADA', 'PACIENCIA', 'SORPRESA', 'COSTUMBRE', 'FUTURO'] },
  { nombre: 'Música', palabras: ['GUITARRA', 'TAMBOR', 'CONCIERTO', 'MELODIA', 'PIANO', 'CANCION', 'ORQUESTA', 'RITMO', 'VIOLIN', 'ENSAYO', 'ESTRIBILLO', 'TROMPETA', 'SILENCIO', 'DISCO', 'CORO'] },
  { nombre: 'El cuerpo', palabras: ['HOMBRO', 'RODILLA', 'MUNECA', 'ESPALDA', 'PESTANA', 'GARGANTA', 'TOBILLO', 'CODO', 'MEJILLA', 'CADERA', 'LATIDO', 'ALIENTO', 'HUELLA', 'CEJA', 'PULGAR'] },
]

/**
 * Para los anagramas: palabras comunes de tres a siete letras. Solo cuentan
 * estas, así se puede decir cuántas quedan y nadie discute si algo vale.
 */
export const COMUNES: string[] = [
  'ala', 'alas', 'alba', 'alma', 'alto', 'amor', 'ante', 'ano', 'arco', 'arena', 'aro', 'arte', 'asa', 'aseo', 'aire',
  'bar', 'baile', 'balsa', 'banco', 'bano', 'barca', 'barco', 'base', 'beso', 'boca', 'bola', 'bolsa', 'bota', 'brisa', 'bruma',
  'cable', 'cabo', 'caja', 'cal', 'calma', 'calor', 'cama', 'campo', 'cana', 'canto', 'capa', 'cara', 'carne', 'caro', 'carta',
  'casa', 'caso', 'cena', 'cera', 'cielo', 'cine', 'cinta', 'cita', 'clase', 'clave', 'cobre', 'coche', 'cola', 'color', 'corta',
  'cosa', 'costa', 'crema', 'cruz', 'cuadro', 'cuero', 'cuerpo', 'cueva', 'culpa', 'cura', 'curso', 'corto',
  'dato', 'dedo', 'deseo', 'diente', 'dios', 'duda', 'duelo', 'dulce', 'duro',
  'eco', 'edad', 'elenco', 'enano', 'enero', 'entre', 'error', 'espejo', 'esposa', 'este', 'estilo',
  'falda', 'fama', 'faro', 'fase', 'fe', 'ficha', 'fiesta', 'filo', 'final', 'flan', 'flecha', 'flor', 'foco', 'fondo', 'forma',
  'foto', 'frase', 'freno', 'fresa', 'frio', 'fruta', 'fuego', 'fuente', 'fuerza', 'fuga', 'furia',
  'gafas', 'gala', 'gallo', 'gana', 'ganso', 'gasto', 'gato', 'gente', 'gesto', 'globo', 'golpe', 'goma', 'gota', 'grano',
  'grasa', 'grupo', 'guante', 'guerra', 'guia', 'gusto',
  'hacha', 'hada', 'harina', 'hebra', 'helado', 'hielo', 'hierro', 'hija', 'hijo', 'hilo', 'hogar', 'hoja', 'hombre', 'hora',
  'horno', 'hueso', 'huevo', 'humo',
  'idea', 'iglesia', 'imagen', 'invierno', 'isla',
  'jabon', 'jardin', 'jaula', 'jefe', 'juego', 'jugo', 'junio', 'justo',
  'labio', 'lado', 'lago', 'lana', 'lanza', 'lapiz', 'lata', 'leche', 'lengua', 'lena', 'leon', 'letra', 'ley', 'libro',
  'lima', 'limon', 'linea', 'lista', 'lluvia', 'lobo', 'loco', 'lomo', 'lucha', 'luna', 'lunes', 'luz',
  'madera', 'madre', 'maiz', 'mal', 'maleta', 'malo', 'mancha', 'mano', 'manta', 'mapa', 'mar', 'marca', 'marco', 'marea',
  'masa', 'mesa', 'meta', 'miedo', 'miel', 'mina', 'mirada', 'mito', 'moda', 'molino', 'moneda', 'monte', 'mosca', 'mota',
  'muela', 'muerte', 'mujer', 'mundo', 'muro', 'museo', 'musica',
  'nabo', 'nacion', 'nada', 'naranja', 'nariz', 'nata', 'nave', 'navidad', 'nido', 'nieve', 'nino', 'noche', 'nombre', 'norte',
  'nota', 'nube', 'nudo', 'nuez', 'numero',
  'obra', 'oca', 'ocaso', 'oeste', 'ojo', 'ola', 'olla', 'olor', 'onda', 'oreja', 'oro', 'osa', 'oso', 'otono', 'oveja',
  'padre', 'pago', 'pais', 'paja', 'palo', 'paloma', 'pan', 'panal', 'pano', 'papel', 'par', 'pared', 'parte', 'paseo', 'paso',
  'pasta', 'pata', 'pato', 'pausa', 'paz', 'pecho', 'pedal', 'pelo', 'pera', 'perla', 'pero', 'perro', 'pesca', 'peso', 'pez',
  'pico', 'pie', 'piedra', 'piel', 'pierna', 'pila', 'pino', 'pintura', 'pisada', 'piso', 'pista', 'plan', 'plata', 'plato',
  'playa', 'plaza', 'pluma', 'pobre', 'poco', 'poder', 'poema', 'polvo', 'ponche', 'posada', 'pozo', 'prado', 'precio',
  'premio', 'prisa', 'prueba', 'pueblo', 'puente', 'puerta', 'puerto', 'pulga', 'pulso', 'punta', 'punto',
  'queso', 'quizas',
  'rabo', 'radio', 'raiz', 'rama', 'rana', 'rato', 'rayo', 'razon', 'recreo', 'red', 'regalo', 'regla', 'reina', 'reja',
  'reloj', 'remo', 'resto', 'rey', 'rienda', 'rincon', 'rio', 'risa', 'roca', 'rollo', 'ropa', 'rosa', 'rostro', 'rueda',
  'ruido', 'rumbo', 'ruta',
  'sabor', 'sal', 'sala', 'salsa', 'salto', 'salud', 'sangre', 'santo', 'sapo', 'sed', 'seda', 'selva', 'sello', 'semana',
  'senda', 'seno', 'sera', 'serie', 'seta', 'siesta', 'siglo', 'signo', 'silla', 'sitio', 'sobre', 'sol', 'sombra', 'sonido',
  'sopa', 'sorpresa', 'suelo', 'sueno', 'suerte', 'suma', 'sur',
  'tabla', 'taco', 'tajo', 'talla', 'tapa', 'tarde', 'tarea', 'taza', 'techo', 'tecla', 'tela', 'tema', 'terror', 'tesoro',
  'tiempo', 'tienda', 'tierra', 'tigre', 'tijera', 'tinta', 'tio', 'tipo', 'tiro', 'toalla', 'tono', 'toro', 'torre', 'torta',
  'tos', 'trabajo', 'tramo', 'trato', 'tren', 'tribu', 'trigo', 'trono', 'trozo', 'trueno', 'tubo', 'tumba', 'turno',
  'ubre', 'union', 'uno', 'urna', 'uva',
  'vaca', 'vacio', 'vagon', 'valle', 'valor', 'vapor', 'vara', 'vaso', 'vecino', 'vela', 'vena', 'venta', 'verano', 'verso',
  'vestido', 'vez', 'via', 'viaje', 'vida', 'vidrio', 'viejo', 'viento', 'viernes', 'vino', 'violin', 'virtud', 'visita',
  'voz', 'vuelo', 'vuelta',
  'yema', 'yeso',
  'zapato', 'zona', 'zorro', 'zumo',
]

/** Las letras de cada ronda de anagramas. Elegidas porque dan muchas palabras. */
export const MADRES: string[] = [
  'blocares', 'aprontes', 'carpenos', 'carpamos', 'belortas', 'malrotes', 'acoplase', 'coleabas',
  'apronteis', 'adormiste', 'bravoceas', 'angelitos', 'empiolara', 'espolinas', 'curativos', 'atleticos',
]

/** Letras que se pueden formar con las de la madre, de tres letras para arriba. */
export function posibles(madre: string): string[] {
  const bolsa: Record<string, number> = {}
  for (const c of madre) bolsa[c] = (bolsa[c] ?? 0) + 1
  return COMUNES.filter((w) => {
    if (w.length < 3 || w.length > madre.length) return false
    const q = { ...bolsa }
    for (const c of w) { if (!q[c]) return false; q[c]-- }
    return true
  })
}

const DIRS: [number, number][] = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]]
export interface Sopa { tema: string; filas: string[]; palabras: { p: string; celdas: number[] }[] }

/** Rejilla con las palabras metidas en las ocho direcciones y el resto relleno. */
export function hacerSopa(semilla: number, ancho = 10, alto = 13, cuantas = 8): Sopa {
  let t = semilla >>> 0
  const rnd = () => { t = (t + 0x6d2b79f5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296 }
  const tema = TEMAS[Math.floor(rnd() * TEMAS.length)]
  const candidatas = [...tema.palabras].filter((p) => p.length <= Math.max(ancho, alto))
  for (let i = candidatas.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [candidatas[i], candidatas[j]] = [candidatas[j], candidatas[i]] }

  const rej: (string | null)[] = Array(ancho * alto).fill(null)
  const metidas: { p: string; celdas: number[] }[] = []
  for (const palabra of candidatas) {
    if (metidas.length >= cuantas) break
    let puesto = false
    for (let intento = 0; intento < 160 && !puesto; intento++) {
      const [dx, dy] = DIRS[Math.floor(rnd() * DIRS.length)]
      const x0 = Math.floor(rnd() * ancho), y0 = Math.floor(rnd() * alto)
      const celdas: number[] = []
      let vale = true
      for (let k = 0; k < palabra.length; k++) {
        const x = x0 + dx * k, y = y0 + dy * k
        if (x < 0 || y < 0 || x >= ancho || y >= alto) { vale = false; break }
        const i = y * ancho + x
        if (rej[i] !== null && rej[i] !== palabra[k]) { vale = false; break }
        celdas.push(i)
      }
      if (!vale) continue
      celdas.forEach((i, k) => { rej[i] = palabra[k] })
      metidas.push({ p: palabra, celdas })
      puesto = true
    }
  }
  const abc = 'AEIOUNRSTLCDMPBGFHVJZ'
  for (let i = 0; i < rej.length; i++) if (rej[i] === null) rej[i] = abc[Math.floor(rnd() * abc.length)]
  const filas: string[] = []
  for (let y = 0; y < alto; y++) filas.push(rej.slice(y * ancho, y * ancho + ancho).join(''))
  return { tema: tema.nombre, filas, palabras: metidas }
}
