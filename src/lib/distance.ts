import type { Place } from './types'

/** Distancia en línea recta entre dos puntos de la Tierra, en metros. */
export function metersBetween(a: Place, b: Place) {
  const R = 6371008.8, rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad
  const la = a.lat * rad, lb = b.lat * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la) * Math.cos(lb) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

const fmt = (n: number) => {
  if (n >= 1e9) return (n / 1e9).toFixed(n < 1e10 ? 1 : 0).replace('.', ',') + ' mil millones de'
  if (n >= 1e6) return (n / 1e6).toFixed(n < 1e7 ? 1 : 0).replace('.', ',') + ' millones de'
  return Math.round(n).toLocaleString('es')
}

/** La misma distancia contada de formas poco serias. */
export const UNITS: { label: (m: number) => string; note: string }[] = [
  { label: (m) => (m < 1000 ? `${Math.round(m)} metros` : `${(m / 1000).toLocaleString('es', { maximumFractionDigits: 1 })} km`), note: 'en línea recta' },
  { label: (m) => `${fmt(m * 1000)} pasitos de hormiga`, note: 'una hormiga avanza un milímetro por paso' },
  { label: (m) => `${fmt(m / 1.7)} abrazos tuyos puestos en fila`, note: 'contando que mides lo que mides' },
  { label: (m) => `${fmt(m / 4000)} canciones caminando`, note: 'a paso normal, con una canción de tres minutos' },
  { label: (m) => `${fmt(m / 300000)} películas en avión`, note: 'si el avión va a 900 por hora' },
  { label: (m) => `${fmt(m / 0.0015)} besos de hormiga`, note: 'no preguntes' },
  { label: (m) => `${fmt(m / 12000)} elefantes africanos en fila`, note: 'de trompa a cola, unos doce metros cada uno' },
  { label: (m) => `${(m / 384400000 * 100).toLocaleString('es', { maximumFractionDigits: 2 })} % del camino a la Luna`, note: 'la Luna está a 384 400 km' },
]
