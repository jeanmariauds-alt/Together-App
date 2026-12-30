import { useEffect, useState } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { Btn, Card, Spinner } from './ui/kit'
import { configProblem } from './lib/supabase'
import { RoomProvider, myRooms } from './lib/room'
import { Home } from './screens/home'
import { Room, type View } from './screens/room'
import { applyTheme, savedMode, savedTheme, type Mode, type Theme } from './theme'
import { navigate } from './lib/util'
import type { Category } from './activities/registry'

type Route = { k: 'home'; code?: string } | { k: 'room'; id: string; view: View }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function parse(): Route {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  if (parts[0] === 'j' && parts[1]) return { k: 'home', code: parts[1].slice(0, 12).toUpperCase() }
  if (parts[0] === 'r' && UUID.test(parts[1] ?? '')) {
    const id = parts[1]
    const [seg, arg] = [parts[2], parts[3]]
    const view: View =
      seg === 'chat' ? { k: 'chat' } : seg === 'nosotros' ? { k: 'nosotros' } : seg === 'ajustes' ? { k: 'ajustes' }
      : seg === 'c' && arg ? { k: 'cat', cat: arg as Category }
      : seg === 'a' && arg ? { k: 'act', id: arg }
      : seg === 'k' && arg ? { k: 'col', id: arg }
      : seg === 's' && UUID.test(arg ?? '') ? { k: 'ses', id: arg }
      : { k: 'panel' }
    return { k: 'room', id, view }
  }
  return { k: 'home' }
}

export default function App() {
  const [route, setRoute] = useState<Route>(parse)
  const [theme, setTheme] = useState<Theme>(savedTheme)
  const [mode, setMode] = useState<Mode>(savedMode)
  const [toast, setToast] = useState('')

  useEffect(() => {
    applyTheme(theme, mode)
    const mq = window.matchMedia?.('(prefers-color-scheme: light)')
    const onScheme = () => mode === 'auto' && applyTheme(theme, mode)
    mq?.addEventListener?.('change', onScheme)
    return () => mq?.removeEventListener?.('change', onScheme)
  }, [theme, mode])

  useEffect(() => {
    const on = () => setRoute(parse())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  const say = (t: string) => { setToast(t); setTimeout(() => setToast((x) => (x === t ? '' : x)), 4000) }

  if (configProblem) return <Setup problem={configProblem} />

  return (
    <>
      {route.k === 'home' ? <div className="sky"><Home code={route.code} /></div> : (
        <RoomProvider key={route.id} roomId={route.id} toast={say} onLost={() => { myRooms.remove(route.id); say('Esa sala ya no existe.'); navigate('/', true) }}
          fallback={(error, retry) => (
            <div className="sky grid min-h-dvh place-items-center p-6">
              {error ? (
                <Card className="grid max-w-sm justify-items-center gap-4 text-center">
                  <AlertTriangle className="text-bad" />
                  <p className="font-display text-xl font-semibold">No pudimos abrir la sala</p>
                  <p className="text-soft">{error}</p>
                  <div className="grid w-full gap-2">
                    <Btn wide onClick={retry}><RefreshCw size={16} /> Reintentar</Btn>
                    <Btn wide look="plain" onClick={() => navigate('/', true)}>Volver al inicio</Btn>
                  </div>
                </Card>
              ) : <Spinner label="Entrando a la sala" />}
            </div>
          )}>
          <Room view={route.view} theme={theme} mode={mode} onTheme={setTheme} onMode={setMode} />
        </RoomProvider>
      )}
      {toast && (
        <div role="status" className="safe-b fixed inset-x-0 bottom-20 z-50 mx-auto w-fit max-w-[92vw] px-4">
          <p className="a-fade rounded-2xl border border-line bg-raise px-4 py-3 text-center text-sm shadow-lg">{toast}</p>
        </div>
      )}
    </>
  )
}

/** Primera vez: faltan los datos de Supabase. */
function Setup({ problem }: { problem: 'missing' | 'secret' }) {
  return (
    <div className="sky grid min-h-dvh place-items-center p-6">
      <Card className="grid max-w-md gap-4">
        <h1 className="font-display text-2xl font-semibold">Falta conectar la base de datos</h1>
        {problem === 'secret' ? (
          <p className="text-bad">La clave que pusiste es secreta (service_role). No se puede usar en el navegador: cualquiera podría leer la sala. Usa la clave pública (anon / publishable).</p>
        ) : (
          <p className="text-soft">Abre el archivo <code className="rounded bg-card px-1.5 py-0.5">config.js</code> y pega los dos datos de tu proyecto de Supabase.</p>
        )}
        <ol className="grid gap-2 text-sm text-soft">
          <li>1. Crea un proyecto gratuito en supabase.com</li>
          <li>2. Abre el SQL Editor y ejecuta el archivo <code className="rounded bg-card px-1.5 py-0.5">supabase/schema.sql</code></li>
          <li>3. En Authentication, activa “Anonymous sign-ins”</li>
          <li>4. En Project Settings → API copia la URL y la clave pública</li>
          <li>5. Pégalas en <code className="rounded bg-card px-1.5 py-0.5">config.js</code> y recarga</li>
        </ol>
        <p className="text-xs text-soft">Las instrucciones completas están en el archivo LÉEME.md del proyecto.</p>
      </Card>
    </div>
  )
}
