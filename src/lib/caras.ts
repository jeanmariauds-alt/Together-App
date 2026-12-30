import type { Slot } from './types'
import type { Avatar } from '../content/avatares'

/**
 * Los avatares de la sala, a mano para quien los pinte.
 * Vive aparte para que el kit de piezas no tenga que conocer la sala entera:
 * si no, se importarían el uno al otro en círculo.
 */
const caras: Partial<Record<Slot, Avatar>> = {}
const oyentes = new Set<() => void>()

export const ponerCaras = (v: Partial<Record<Slot, Avatar>>) => {
  let cambia = false
  for (const s of [1, 2] as Slot[]) {
    if (JSON.stringify(caras[s]) !== JSON.stringify(v[s])) { caras[s] = v[s]; cambia = true }
  }
  if (cambia) oyentes.forEach((f) => f())
}
export const caraDe = (s: Slot): Avatar => caras[s] ?? {}
export const alCambiarCaras = (f: () => void) => { oyentes.add(f); return () => { oyentes.delete(f) } }
