/**
 * Lo que se puede poner en el avatar y lo que cuesta.
 *
 * Los puntos son los que ya se ganan jugando: no hay moneda aparte ni nada que
 * comprar. Lo que se desbloquea queda desbloqueado para siempre.
 */
export interface Pieza { id: string; nombre: string; coste: number }
export interface Familia { id: 'color' | 'fondo' | 'marco' | 'adorno'; nombre: string; piezas: Pieza[] }

export const FAMILIAS: Familia[] = [
  {
    id: 'color', nombre: 'Color',
    piezas: [
      { id: 'propio', nombre: 'El tuyo de siempre', coste: 0 },
      { id: 'menta', nombre: 'Menta', coste: 0 },
      { id: 'mandarina', nombre: 'Mandarina', coste: 10 },
      { id: 'ciruela', nombre: 'Uva', coste: 10 },
      { id: 'mar', nombre: 'Océano', coste: 25 },
      { id: 'arena', nombre: 'Trigo', coste: 25 },
      { id: 'carbon', nombre: 'Carbón', coste: 60 },
      { id: 'oro', nombre: 'Oro', coste: 120 },
    ],
  },
  {
    id: 'fondo', nombre: 'Fondo',
    piezas: [
      { id: 'liso', nombre: 'Liso', coste: 0 },
      { id: 'degradado', nombre: 'Degradado', coste: 15 },
      { id: 'lunares', nombre: 'Lunares', coste: 30 },
      { id: 'rayas', nombre: 'Rayas', coste: 30 },
      { id: 'noche', nombre: 'Estrellado', coste: 80 },
      { id: 'olas', nombre: 'Olas', coste: 80 },
    ],
  },
  {
    id: 'marco', nombre: 'Marco',
    piezas: [
      { id: 'ninguno', nombre: 'Sin marco', coste: 0 },
      { id: 'fino', nombre: 'Fino', coste: 20 },
      { id: 'doble', nombre: 'Doble', coste: 45 },
      { id: 'punteado', nombre: 'Punteado', coste: 45 },
      { id: 'brillo', nombre: 'Con brillo', coste: 100 },
    ],
  },
  {
    id: 'adorno', nombre: 'Adorno',
    piezas: [
      { id: 'nada', nombre: 'Nada', coste: 0 },
      { id: 'inicial', nombre: 'Tu inicial', coste: 0 },
      { id: 'corazon', nombre: 'Corazón', coste: 20 },
      { id: 'estrella', nombre: 'Estrella', coste: 20 },
      { id: 'luna', nombre: 'Luna', coste: 50 },
      { id: 'rayo', nombre: 'Rayo', coste: 50 },
      { id: 'corona', nombre: 'Corona', coste: 150 },
    ],
  },
]

export const COLORES: Record<string, string> = {
  menta: '#8fe0bd', mandarina: '#ffb454', ciruela: '#c3a2f2', mar: '#7fb4ff',
  arena: '#e4c89a', carbon: '#6e7789', oro: '#f2c230',
}

export type Avatar = Partial<Record<Familia['id'], string>>

/** Cuánto cuesta todo lo elegido: así se sabe qué hace falta tener ganado. */
export const costeDe = (a: Avatar) =>
  FAMILIAS.reduce((suma, f) => suma + (f.piezas.find((p) => p.id === a[f.id])?.coste ?? 0), 0)

/** El siguiente premio por alcanzar, para que se vea a cuánto está. */
export function siguiente(puntos: number): { nombre: string; coste: number } | null {
  const todas = FAMILIAS.flatMap((f) => f.piezas).filter((p) => p.coste > puntos).sort((a, b) => a.coste - b.coste)
  return todas[0] ? { nombre: todas[0].nombre, coste: todas[0].coste } : null
}
