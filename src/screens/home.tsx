import { useEffect, useState } from 'react'
import { ArrowRight, Compass, Copy, KeyRound, Link2, Plus, Users } from 'lucide-react'
import { Btn, Card, Field, Sheet, Spinner } from '../ui/kit'
import { Lights } from '../ui/art'
import { Instalar } from '../ui/instalar'
import { dentroDeApp, ensureUser, explain, rpc, sinMemoria } from '../lib/supabase'
import { myRooms } from '../lib/room'
import { copy, navigate, store } from '../lib/util'

const tz = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'

/** Snapchat, Instagram y compañía abren los enlaces en un navegador propio que
 *  borra lo que guardamos: ahí la sala se pierde en cada visita. */
function AbrirFuera() {
  const [copiado, setCopiado] = useState(false)
  return (
    <Card className="grid gap-3 border-accent/40 bg-accent/10">
      <p className="flex items-center gap-2 font-medium"><Compass size={18} className="text-accent" /> Ábrelo en tu navegador</p>
      <p className="text-sm text-soft">
        {dentroDeApp
          ? 'Estás dentro del navegador de otra app. Ahí la sala se pierde cada vez que cierras. Toca el menú ••• y elige “Abrir en el navegador”, o copia el enlace y pégalo en Safari o Chrome.'
          : 'Este navegador no deja guardar nada entre visitas (puede ser el modo privado). La sala funcionará ahora, pero la perderás al cerrar. Mejor ábrelo en una pestaña normal.'}
      </p>
      <Btn look="soft" wide onClick={() => { void copy(location.href); setCopiado(true); setTimeout(() => setCopiado(false), 2000) }}>
        <Copy size={16} /> {copiado ? 'Enlace copiado' : 'Copiar el enlace'}
      </Btn>
    </Card>
  )
}

export function Home({ code }: { code?: string }) {
  const [name, setName] = useState(() => store.get('name', ''))
  const [join, setJoin] = useState(code ?? '')
  const [busy, setBusy] = useState<'crear' | 'entrar' | null>(null)
  const [error, setError] = useState('')
  const [recovery, setRecovery] = useState(false)
  const [ready, setReady] = useState(false)
  const rooms = myRooms.list()

  useEffect(() => { ensureUser().then(() => setReady(true)).catch((e) => { setError(explain(e)); setReady(true) }) }, [])

  const go = async (mode: 'crear' | 'entrar') => {
    const n = name.trim()
    if (!n) return setError('Escribe tu nombre para que tu pareja sepa quién eres.')
    if (mode === 'entrar' && join.trim().length < 4) return setError('Escribe el código que te pasaron.')
    setBusy(mode); setError('')
    try {
      store.set('name', n)
      const res = await rpc<{ room_id?: string; error?: string }>(mode === 'crear' ? 'create_room' : 'join_room',
        mode === 'crear' ? { p_name: n, p_tz: tz() } : { p_code: join.trim(), p_name: n, p_tz: tz() })
      if (res.error) throw new Error(res.error)
      myRooms.add({ id: res.room_id!, name: 'Nuestra sala', mine: n })
      navigate(`/r/${res.room_id}`, true)
    } catch (e) { setError(explain(e)) }
    setBusy(null)
  }

  if (!ready) return <Spinner label="Preparando" />

  return (
    <div className="safe-t safe-b mx-auto grid max-w-lg gap-6 px-5 pt-6">
      <div className="grid gap-3">
        <Lights a b className="-mx-2 h-28 w-[calc(100%+1rem)]" />
        <h1 className="text-center font-display text-[42px] font-bold leading-none">Together</h1>
        <p className="text-center text-soft">Un lugar privado para los dos, aunque estén lejos.</p>
      </div>

      {(dentroDeApp || sinMemoria) && <AbrirFuera />}
      <Instalar />

      {!!rooms.length && (
        <div className="grid gap-2">
          <p className="text-sm font-medium text-soft">Volver a una sala</p>
          {rooms.map((r) => (
            <button key={r.id} onClick={() => navigate(`/r/${r.id}`)} className="flex min-h-14 items-center gap-3 rounded-2xl border border-line bg-card px-4 text-left transition active:scale-[.99]">
              <Users size={18} className="text-accent" /><span className="flex-1 truncate">{r.name}</span><ArrowRight size={18} className="text-soft" />
            </button>
          ))}
        </div>
      )}

      <Card className="grid gap-4">
        <Field label="Tu nombre" value={name} maxLength={24} autoComplete="given-name" onChange={(e) => setName(e.target.value)} placeholder="Como quieres que te llame" />
        <Btn wide busy={busy === 'crear'} onClick={() => go('crear')}><Plus size={18} /> Crear nuestra sala</Btn>
        <div className="flex items-center gap-3 text-sm text-soft"><span className="h-px flex-1 bg-line" />o entra con un código<span className="h-px flex-1 bg-line" /></div>
        <Field label="Código de la sala" value={join} maxLength={12} autoCapitalize="characters" spellCheck={false}
          onChange={(e) => setJoin(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} placeholder="ABCD1234" className="text-center font-display text-xl tracking-[.3em]" />
        <Btn wide look="soft" busy={busy === 'entrar'} onClick={() => go('entrar')}><Link2 size={18} /> Entrar</Btn>
        {error && <p role="alert" className="text-center text-sm text-bad">{error}</p>}
      </Card>

      <button onClick={() => setRecovery(true)} className="flex items-center justify-center gap-2 text-sm text-soft underline">
        <KeyRound size={15} /> Cambié de teléfono o perdí mi sala
      </button>
      <p className="text-center text-xs text-soft">No hace falta crear una cuenta. La sala solo se abre con su enlace o su código.</p>
      {recovery && <Recovery name={name} onClose={() => setRecovery(false)} />}
    </div>
  )
}

function Recovery({ name, onClose }: { name: string; onClose: () => void }) {
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const go = async () => {
    setBusy(true); setError('')
    try {
      const res = await rpc<{ room_id?: string; error?: string }>('reclaim_seat', { p_recovery: code.trim(), p_tz: tz() })
      if (res.error) throw new Error(res.error)
      myRooms.add({ id: res.room_id!, name: 'Nuestra sala', mine: name })
      navigate(`/r/${res.room_id}`, true); onClose()
    } catch (e) { setError(explain(e)) }
    setBusy(false)
  }
  return (
    <Sheet title="Recuperar mi lugar" onClose={onClose}>
      <p className="mb-4 text-soft">Usa el código de recuperación que aparece en los ajustes de la sala. Recupera tu lugar sin ocupar el de tu pareja.</p>
      <div className="grid gap-3 pb-2">
        <Field label="Código de recuperación" value={code} maxLength={20} autoCapitalize="characters" spellCheck={false}
          onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} className="text-center font-display tracking-widest" />
        <Btn wide busy={busy} disabled={code.length < 8} onClick={go}>Recuperar</Btn>
        {error && <p role="alert" className="text-center text-sm text-bad">{error}</p>}
      </div>
    </Sheet>
  )
}
