import { useState } from 'react'
import { Copy, DoorOpen, KeyRound, Link2, LogOut, Music, Palette, Share2, UserRoundCog, Volume2 } from 'lucide-react'
import { Btn, Card, Chips, Choice, Confirm, Field, Orb, Sheet, cx } from '../ui/kit'
import { CAMBIOS, COMPILADO, VERSION } from '../content/cambios'
import { FAMILIAS, siguiente, type Avatar } from '../content/avatares'
import { rpc } from '../lib/supabase'
import { myRooms, useRoom } from '../lib/room'

import { copy, navigate, shareOrCopy, store } from '../lib/util'
import { feel, feelOn, setFeel } from '../lib/feel'
import type { Mode, Theme } from '../theme'
import { THEMES, applyTheme } from '../theme'

export function Settings({ theme, mode, onTheme, onMode }: { theme: Theme; mode: Mode; onTheme: (t: Theme) => void; onMode: (m: Mode) => void }) {
  const [cambios, setCambios] = useState(false)
  const r = useRoom()
  const [name, setName] = useState(r.me.name)
  const [roomName, setRoomName] = useState(r.room.name)
  const [music, setMusic] = useState(r.room.music?.url ?? '')
  const [recovery, setRecovery] = useState('')
  const [leave, setLeave] = useState<'salir' | 'liberar' | null>(null)
  const [note, setNote] = useState('')
  const [sound, setSound] = useState(feelOn)

  const link = `${location.origin}${location.pathname}#/j/${r.room.code}`
  const say = (t: string) => { setNote(t); setTimeout(() => setNote(''), 2500) }

  return (
    <div className="grid gap-5 pb-4">
      <Card className="grid gap-3">
        <p className="flex items-center gap-2 font-semibold"><Link2 size={18} className="text-accent" /> Invitar a {r.partner ? 'alguien más' : 'tu pareja'}</p>
        {r.partner ? <p className="text-sm text-soft">La sala ya está completa. Si necesitas invitar de nuevo, primero libera el otro lugar más abajo.</p> : (
          <>
            <p className="font-display text-3xl font-bold tracking-[.25em] text-accent">{r.room.code}</p>
            <p className="text-sm text-soft">Comparte el enlace o dile el código. Cuando entre, nadie más podrá usarlo.</p>
            <div className="grid grid-cols-2 gap-2">
              <Btn onClick={async () => { const res = await shareOrCopy('Entra a nuestra sala en Together', link); if (res === 'copied') say('Enlace copiado') }}><Share2 size={16} /> Compartir</Btn>
              <Btn look="soft" onClick={async () => say((await copy(r.room.code)) ? 'Código copiado' : 'Copia el código a mano')}><Copy size={16} /> Copiar código</Btn>
            </div>
          </>
        )}
      </Card>

      <Card className="grid gap-4">
        <p className="flex items-center gap-2 font-semibold"><UserRoundCog size={18} className="text-accent" /> Nombres</p>
        <div className="flex items-center gap-3">
          <Orb slot={r.me.slot} name={name} size={40} />
          <Field label="Tu nombre" className="flex-1" value={name} maxLength={24} onChange={(e) => setName(e.target.value)}
            onBlur={() => { const n = name.trim(); if (n && n !== r.me.name) { store.set('name', n); void r.guard(r.patchMe({ name: n })) } else setName(r.me.name) }} />
        </div>
        <Field label="Nombre de la sala" value={roomName} maxLength={40} onChange={(e) => setRoomName(e.target.value)}
          onBlur={() => { const n = roomName.trim(); if (n && n !== r.room.name) void r.guard(r.patchRoom({ name: n })); else setRoomName(r.room.name) }} />
      </Card>

      <Card className="grid gap-4">
        <p className="flex items-center gap-2 font-semibold"><Palette size={18} className="text-accent" /> Apariencia</p>
        <div className="grid gap-2">
          <span className="text-sm font-medium text-soft">Tema</span>
          <div className="flex flex-wrap gap-2">
            {THEMES.map((t) => (
              <button key={t.v} aria-pressed={theme === t.v} onClick={() => { onTheme(t.v); applyTheme(t.v, mode) }}
                className={cx('flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition active:scale-95', theme === t.v ? 'border-accent' : 'border-line')}>
                <span className="size-4 rounded-full" style={{ background: t.dot }} />{t.t}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-2">
          <span className="text-sm font-medium text-soft">Sonido y vibración</span>
          <Choice on={sound} onClick={() => { const v = !sound; setSound(v); setFeel(v); if (v) feel.ok() }}>
            <span className="flex items-center gap-3"><Volume2 size={18} className={sound ? 'text-accent' : 'text-soft'} />{sound ? 'Activados' : 'Desactivados'}</span>
          </Choice>
        </div>
        <div className="grid gap-2">
          <span className="text-sm font-medium text-soft">Modo</span>
          <Chips label="Modo" value={mode} onChange={(m) => { onMode(m); applyTheme(theme, m) }}
            options={[{ v: 'dark', t: 'Oscuro' }, { v: 'light', t: 'Claro' }, { v: 'auto', t: 'Según el teléfono' }]} />
        </div>
      </Card>

      <Card className="grid gap-3">
        <p className="flex items-center gap-2 font-semibold"><Music size={18} className="text-accent" /> Música de fondo</p>
        <p className="text-sm text-soft">Pega un enlace de YouTube, Spotify o lo que usen. Aparece un botón para abrirlo en los dos teléfonos.</p>
        <Field label="Enlace" value={music} inputMode="url" onChange={(e) => setMusic(e.target.value)} placeholder="https://…" />
        <div className="grid grid-cols-2 gap-2">
          <Btn look="soft" onClick={() => { const u = music.trim(); if (u && !/^https?:\/\//i.test(u)) return r.toast('El enlace debe empezar por https://'); void r.guard(r.patchRoom({ music: u ? { url: u.slice(0, 500) } : null })); say(u ? 'Música guardada' : 'Música quitada') }}>Guardar</Btn>
          <Btn look="plain" onClick={() => { setMusic(''); void r.guard(r.patchRoom({ music: null })) }}>Quitar</Btn>
        </div>
      </Card>

      <Card className="grid gap-3">
        <p className="flex items-center gap-2 font-semibold"><KeyRound size={18} className="text-accent" /> Tu código de recuperación</p>
        <p className="text-sm text-soft">Guárdalo donde quieras. Sirve para volver a tu lugar si cambias de teléfono o borras los datos del navegador.</p>
        {recovery ? (
          <>
            <p className="select-all break-all rounded-2xl border border-line bg-card px-4 py-3 text-center font-display text-lg tracking-widest">{recovery}</p>
            <Btn look="soft" onClick={async () => say((await copy(recovery)) ? 'Código copiado' : 'Cópialo a mano')}><Copy size={16} /> Copiar</Btn>
          </>
        ) : <Btn look="soft" onClick={async () => { const c = await r.guard(rpc<string>('my_recovery_code', { p_room: r.room.id })); if (c) setRecovery(c) }}>Ver mi código</Btn>}
      </Card>

      <Card className="grid gap-3">
        <p className="flex items-center gap-2 font-semibold text-bad"><DoorOpen size={18} /> Dejar la sala</p>
        {r.partner && <Btn look="soft" onClick={() => setLeave('liberar')}>Liberar el lugar de {r.partner.name}</Btn>}
        <Btn look="danger" onClick={() => setLeave('salir')}><LogOut size={16} /> Salir de esta sala</Btn>
        <p className="text-xs text-soft">Al salir se genera un código nuevo y el anterior deja de funcionar. Lo que guardaron sigue en la sala.</p>
      </Card>

      {note && <p role="status" className="text-center text-sm text-good">{note}</p>}

      <TuAvatar />

      <button onClick={() => setCambios(true)} className="pb-2 text-center text-xs text-soft underline">
        Together {VERSION}{COMPILADO && ` · ${COMPILADO}`} — ver novedades
      </button>
      {cambios && <Novedades onClose={() => setCambios(false)} />}

      {leave && (
        <Confirm title={leave === 'salir' ? 'Salir de la sala' : 'Liberar el otro lugar'}
          text={leave === 'salir' ? 'Dejarás tu lugar libre y el código cambiará. Podrás volver con tu código de recuperación.' : `${r.partner?.name ?? 'Tu pareja'} tendrá que entrar otra vez con el código nuevo.`}
          action={leave === 'salir' ? 'Salir' : 'Liberar'} onClose={() => setLeave(null)}
          onYes={async () => {
            const slot = leave === 'salir' ? r.me.slot : (r.partner?.slot ?? r.me.slot)
            await r.guard(rpc('release_seat', { p_room: r.room.id, p_slot: slot }))
            if (leave === 'salir') { myRooms.remove(r.room.id); navigate('/', true) }
          }} />
      )}
    </div>
  )
}

/** Hoja de ajustes rápida desde la barra superior. */
export function MusicSheet({ url, onClose }: { url: string; onClose: () => void }) {
  return (
    <Sheet title="Música de fondo" onClose={onClose}>
      <p className="mb-4 text-soft">Ábranlo los dos a la vez y den al play en el mismo momento.</p>
      <a href={url} target="_blank" rel="noreferrer noopener" className="mb-2 flex min-h-13 items-center justify-center gap-2 rounded-full bg-accent font-semibold text-on">
        <Music size={18} /> Abrir la música
      </a>
      <p className="break-all pb-2 text-center text-xs text-soft">{url}</p>
    </Sheet>
  )
}

/** Qué cambió y cuándo. */
export function Novedades({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="Novedades" onClose={onClose}>
      <div className="grid gap-6 pb-4">
        {CAMBIOS.map((c) => (
          <div key={c.v} className="grid gap-2">
            <p className="flex items-baseline gap-2">
              <span className="rounded-full bg-accent px-2.5 py-0.5 text-sm font-bold text-on">{c.v}</span>
              <span className="font-display text-lg font-semibold">{c.titulo}</span>
            </p>
            <ul className="grid gap-1.5 text-sm text-soft">
              {c.puntos.map((t) => <li key={t} className="flex gap-2"><span className="text-accent">·</span>{t}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </Sheet>
  )
}

/** Lo que se gana jugando se gasta aquí. Nada se pierde: desbloqueado es para siempre. */
function TuAvatar() {
  const r = useRoom()
  const puntos = r.me.points ?? 0
  const puesto: Avatar = (r.me.avatar ?? {}) as Avatar
  const [elegido, setElegido] = useState<Avatar>(puesto)
  const [guardando, setGuardando] = useState(false)
  const falta = siguiente(puntos)

  const cambiar = async (familia: string, pieza: string) => {
    const nuevo = { ...elegido, [familia]: pieza }
    setElegido(nuevo)
    setGuardando(true)
    await r.guard(rpc('set_avatar', { p_room: r.room.id, p_avatar: nuevo }))
    await r.guard(Promise.resolve(r.patchMe({})))
    setGuardando(false)
  }

  return (
    <Card className="grid gap-4">
      <div className="flex items-center gap-3">
        <Orb slot={r.me.slot} name={r.me.name} size={56} look={elegido} />
        <div className="flex-1">
          <p className="font-semibold">Tu avatar</p>
          <p className="text-sm text-soft">{puntos} puntos ganados{guardando ? ' · guardando' : ''}</p>
        </div>
      </div>

      {FAMILIAS.map((f) => (
        <div key={f.id} className="grid gap-2">
          <p className="text-sm font-medium text-soft">{f.nombre}</p>
          <div className="flex flex-wrap gap-1.5">
            {f.piezas.map((pz) => {
              const abierto = puntos >= pz.coste
              const puesta = (elegido[f.id] ?? f.piezas[0].id) === pz.id
              return (
                <button key={pz.id} disabled={!abierto} onClick={() => void cambiar(f.id, pz.id)}
                  className={cx('rounded-full border px-3 py-1.5 text-sm transition',
                    puesta ? 'border-accent bg-accent/20 font-medium' : 'border-line bg-card',
                    !abierto && 'opacity-40')}>
                  {pz.nombre}{!abierto && ` · ${pz.coste}`}
                </button>
              )
            })}
          </div>
        </div>
      ))}

      {falta && <p className="text-xs text-soft">Lo siguiente que se abre es «{falta.nombre}», a {falta.coste - puntos} puntos de aquí.</p>}
    </Card>
  )
}
