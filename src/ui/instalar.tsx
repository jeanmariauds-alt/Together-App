import { useEffect, useState } from 'react'
import { Share, SquarePlus, X } from 'lucide-react'
import { Card, cx } from './kit'
import { store } from '../lib/util'

/**
 * En iPhone no hay instalador: se añade a la pantalla de inicio desde Safari.
 * Este aviso solo sale a quien puede hacerlo y todavía no lo ha hecho, y se
 * puede quitar para siempre.
 */
export function Instalar() {
  const [fuera, setFuera] = useState(true)
  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches
      || (navigator as unknown as { standalone?: boolean }).standalone === true
    const esIOS = /iPhone|iPad|iPod/.test(navigator.userAgent)
    const safari = /Safari/.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS|Snapchat|Instagram|FBAN|FBAV/.test(navigator.userAgent)
    setFuera(standalone || !esIOS || !safari || !!store.get('sin-instalar', false))
  }, [])
  if (fuera) return null
  return (
    <Card className={cx('relative grid gap-2 border-accent/40 bg-accent/10')}>
      <button aria-label="Cerrar" onClick={() => { store.set('sin-instalar', true); setFuera(true) }}
        className="absolute right-3 top-3 text-soft"><X size={16} /></button>
      <p className="font-medium">Ponla en tu pantalla de inicio</p>
      <p className="text-sm text-soft">
        Queda con su icono, se abre a pantalla completa sin la barra del navegador y se actualiza sola.
      </p>
      <p className="flex flex-wrap items-center gap-1.5 text-sm">
        Toca <Share size={16} className="inline text-accent" /> abajo y luego
        <span className="inline-flex items-center gap-1 rounded-md bg-card px-1.5 py-0.5"><SquarePlus size={14} /> Añadir a pantalla de inicio</span>
      </p>
    </Card>
  )
}
