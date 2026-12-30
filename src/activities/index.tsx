import { lazy, Suspense } from 'react'
import { Btn, Card, Spinner } from '../ui/kit'
import { useGame } from '../lib/room'
import type { Game } from '../lib/room'
import { Deck, EitherOr, GuessMine, KnowQuiz, TruthDare, TwoTruths } from './questions'
import { Collection, Confessions, Planner, Surprise } from './romantic'
const Mystery = lazy(() => import('./mystery').then((m) => ({ default: m.Mystery })))
const Adventure = lazy(() => import('./adventure').then((m) => ({ default: m.Adventure })))
const Pintar = lazy(() => import('./pintar').then((m) => ({ default: m.Pintar })))
const Bomb = lazy(() => import('./bomb').then((m) => ({ default: m.Bomb })))
const Bomba = lazy(() => import('./bomba').then((m) => ({ default: m.Bomba })))
const Maze = lazy(() => import('./maze').then((m) => ({ default: m.Maze })))
const Sopa = lazy(() => import('./words').then((m) => ({ default: m.SopaLetras })))
const Anagramas = lazy(() => import('./words').then((m) => ({ default: m.Anagramas })))
const Aim = lazy(() => import('./aim').then((m) => ({ default: m.Aim })))
const Caso = lazy(() => import('./caso').then((m) => ({ default: m.Caso })))
const Pool = lazy(() => import('./pool').then((m) => ({ default: m.Pool })))
const Spot7 = lazy(() => import('./spot7').then((m) => ({ default: m.Spot7 })))
const PhoneCaseGame = lazy(() => import('./phonecase').then((m) => ({ default: m.PhoneCaseGame })))
import { Duel, LiveGuess, Places, Story } from './creative'
import { Memory, Quiz, RPS, Riddles, Spot, WordGame } from './challenges'
import { DateNight } from './datenight'

export { Collection }

/** Elige el motor según el tipo de partida. */
export function ActivityBody({ g }: { g: Game }) {
  return <Suspense fallback={<Spinner label="Cargando la actividad" />}>{/* La clave reinicia lo que el componente guarde por su cuenta al cambiar de partida */}<Body key={g.s.id} g={g} /></Suspense>
}

function Body({ g }: { g: Game }) {
  switch (g.s.kind) {
    case 'deck': return <Deck g={g} />
    case 'truthdare': return <TruthDare g={g} />
    case 'guessmine': return <GuessMine g={g} />
    case 'know': return <KnowQuiz g={g} />
    case 'twotruths': return <TwoTruths g={g} />
    case 'either': return <EitherOr g={g} />
    case 'planner': return <Planner g={g} />
    case 'confessions': return <Confessions g={g} />
    case 'surprise': return <Surprise g={g} />
    case 'mystery': return <Mystery g={g} />
    case 'adventure': return <Adventure g={g} />
    case 'draw': return <LiveGuess g={g} mode="dibujo" />
    case 'clues': return <LiveGuess g={g} mode="pistas" />
    case 'places': return <Places g={g} />
    case 'story': return <Story g={g} />
    case 'color': return <Pintar g={g} />
    case 'bomba': return <Bomb g={g} />
    case 'bomba2': return <Bomba g={g} />
    case 'maze': return <Maze g={g} />
    case 'phonecase': return <PhoneCaseGame g={g} />
    case 'caso': return <Caso g={g} />
    case 'billar': return <Pool g={g} />
    case 'sopa': return <Sopa g={g} />
    case 'anagramas': return <Anagramas g={g} />
    case 'pong': return <Aim g={g} modo="pong" />
    case 'skee': return <Aim g={g} modo="skee" />
    case 'canasta': return <Aim g={g} modo="canasta" />
    case 'spot7': return <Spot7 g={g} />
    case 'photos': return <Duel g={g} kind="foto" />
    case 'search': return <Duel g={g} kind="enlace" />
    case 'rps': return <RPS g={g} />
    case 'quiz': return <Quiz g={g} />
    case 'speed': return <Quiz g={g} speed />
    case 'riddles': return <Riddles g={g} />
    case 'memory': return <Memory g={g} />
    case 'spot': return <Spot g={g} />
    case 'words': return <WordGame g={g} />
    case 'datenight': return <DateNight g={g} render={(id, onDone) => <Child id={id} onDone={onDone} />} />
    default: return <Card><p className="text-soft">Esta actividad no está disponible en esta versión.</p></Card>
  }
}

/** Una actividad dentro de Date Night. */
function Child({ id, onDone }: { id: string; onDone: () => void }) {
  const g = useGame(id, onDone)
  if (!g) return <Spinner label="Abriendo la actividad" />
  return (
    <>
      <ActivityBody g={g} />
      {g.s.status === 'done' && <Btn wide className="mt-3" onClick={onDone}>Siguiente etapa</Btn>}
    </>
  )
}

/** Pantalla de una partida. */
export function ActivityScreen({ sessionId, onDone }: { sessionId: string; onDone: () => void }) {
  const g = useGame(sessionId, onDone)
  if (!g) return <Spinner label="Cargando la actividad" />
  return <ActivityBody g={g} />
}
