import { useState } from 'react'
import { MapPin, MapPinOff, Repeat } from 'lucide-react'
import { Btn, Card, cx } from './kit'
import { useRoom } from '../lib/room'
import { rpc } from '../lib/supabase'
import { metersBetween, UNITS } from '../lib/distance'
import { store } from '../lib/util'

/** Cuánto hay entre los dos, contado de formas poco serias. */
export function Distance() {
  const r = useRoom()
  const [busy, setBusy] = useState(false)
  const [unit, setUnit] = useState(() => store.get('unit', 1))
  const mine = r.me.place
  const theirs = r.partner?.place ?? null

  const share = () => {
    if (!navigator.geolocation) return r.toast('Este navegador no sabe dónde está.')
    setBusy(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        await r.guard(rpc('set_place', { p_room: r.room.id, p_lat: pos.coords.latitude, p_lng: pos.coords.longitude }))
        setBusy(false)
      },
      (e) => { setBusy(false); r.toast(e.code === 1 ? 'Le dijiste que no al permiso de ubicación. Puedes cambiarlo en los ajustes del navegador.' : 'No se pudo saber dónde estás.') },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 },
    )
  }

  if (!mine || !theirs) {
    return (
      <Card className="grid gap-3">
        <p className="flex items-center gap-2 font-semibold"><MapPin size={18} className="text-accent" /> ¿Cuánto hay entre nosotros?</p>
        <p className="text-sm text-soft">
          {!mine && !theirs ? 'Los dos tienen que activarlo.' : !mine ? `${r.names[r.me.slot === 1 ? 2 : 1]} ya lo activó. Faltas tú.` : 'Ya está tu parte. Falta que lo active tu pareja.'}
          {' '}Se guarda redondeado a un kilómetro, nunca tu dirección, y lo puedes quitar cuando quieras.
        </p>
        {!mine && <Btn wide busy={busy} onClick={share}><MapPin size={18} /> Activar en este teléfono</Btn>}
        {mine && <Btn wide look="plain" onClick={() => void r.guard(rpc('clear_place', { p_room: r.room.id }))}><MapPinOff size={16} /> Quitar la mía</Btn>}
      </Card>
    )
  }

  const m = metersBetween(mine, theirs)
  const u = UNITS[unit % UNITS.length]
  return (
    <Card className="grid justify-items-center gap-2 bg-accent/10 text-center">
      <p className="text-sm text-soft">Ahora mismo nos separan</p>
      <p className="font-display text-[26px] font-semibold leading-tight">{u.label(m)}</p>
      <p className="text-sm text-soft">{u.note}</p>
      <div className="mt-1 flex gap-2">
        <button onClick={() => { const n = unit + 1; setUnit(n); store.set('unit', n) }}
          className={cx('flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-medium transition active:scale-95')}>
          <Repeat size={15} /> En otra cosa
        </button>
        <button onClick={() => void r.guard(rpc('clear_place', { p_room: r.room.id }))} className="min-h-11 rounded-full px-3 text-sm text-soft">Quitar</button>
      </div>
    </Card>
  )
}
