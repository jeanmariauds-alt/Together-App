import type { SceneId } from '../ui/art'
import type { Level } from '../content/prompts'
import { loadPack, type Pack } from '../content/packs'
import { pickFresh, newSeed, shuffle, seeded, type Memoria } from '../lib/util'
import { MADRES } from '../content/palabras'

export type Category = 'romance' | 'juegos' | 'preguntas' | 'aventuras' | 'misterios' | 'retos' | 'creatividad' | 'sorpresa' | 'arcade'
export const CATEGORIES: { id: Category; title: string; blurb: string; scene: SceneId }[] = [
  { id: 'romance', title: 'Actividades románticas', blurb: 'Planes, cartas y recuerdos para los dos', scene: 'romance' },
  { id: 'juegos', title: 'Juegos de pareja', blurb: 'Para saber cuánto se conocen de verdad', scene: 'juegos' },
  { id: 'preguntas', title: 'Preguntas y confesiones', blurb: 'De lo ligero a lo que cuesta decir', scene: 'preguntas' },
  { id: 'aventuras', title: 'Aventuras interactivas', blurb: 'Historias que cambian según lo que voten', scene: 'aventuras' },
  { id: 'misterios', title: 'Misterios y detectives', blurb: 'Un caso, dos investigadores, pistas separadas', scene: 'misterios' },
  { id: 'retos', title: 'Retos y competencias', blurb: 'Rapidez, memoria y mucho pique', scene: 'retos' },
  { id: 'creatividad', title: 'Actividades creativas', blurb: 'Dibujar, inventar y adivinar', scene: 'creatividad' },
  { id: 'arcade', title: 'Arcade', blurb: 'Juegos de los dos, uno contra el reloj', scene: 'retos' },
  { id: 'sorpresa', title: 'Experiencias sorpresa', blurb: 'Date Night y propuestas al azar', scene: 'sorpresa' },
]

export interface Activity {
  id: string; title: string; blurb: string; cat: Category
  /** Niveles de intensidad disponibles. */
  levels?: boolean
  /** Actividad guardada (no es una partida). */
  collection?: 'dream' | 'memory' | 'letter' | 'capsule' | 'date' | 'question'
  picker?: 'mystery' | 'adventure'
  minutes: number
  build?: (opts: { level: Level; custom: string[]; rounds: number; mem?: Memoria }) => Promise<Spec>
}
export interface Spec { kind: string; title: string; config: any; state: any }

const deckOf = (mode: string, bankOf: (p: Pack) => Record<Level, string[]>, id: string, n = 8) =>
  async ({ level, rounds, mem }: { level: Level; rounds: number; mem?: Memoria }): Promise<Spec> => {
    const bank = bankOf(await loadPack())[level]
    return { kind: 'deck', title: '', config: { mode, items: pickFresh(bank, Math.min(rounds || n, bank.length), id + level, (x) => x, mem) }, state: { i: 0 } }
  }

export const ACTIVITIES: Activity[] = [
  // Juegos de pareja
  { id: 'likely', title: '¿Quién es más probable que…?', blurb: 'Señalen a la vez. Van a discutir.', cat: 'juegos', levels: true, minutes: 10, build: deckOf('quien', (p) => p.likely, 'likely') },
  { id: 'know', title: '¿Qué tanto nos conocemos?', blurb: 'Uno responde, el otro adivina', cat: 'juegos', minutes: 15, build: async ({ rounds, mem }) => { const { know } = await loadPack(); return { kind: 'know', title: '', config: { items: pickFresh(know, Math.min(rounds || 10, know.length), 'know', (x) => x.q, mem), seed: newSeed() }, state: { i: 0 } } } },
  { id: 'truthdare', title: 'Verdad o reto', blurb: 'Por turnos, sin trampas', cat: 'juegos', levels: true, minutes: 20, build: async ({ level, rounds, mem }) => { const { truth, dare } = await loadPack(); return { kind: 'truthdare', title: '', config: { truths: pickFresh(truth[level], 10, 'truth' + level, (x) => x, mem), dares: pickFresh(dare[level], 10, 'dare' + level, (x) => x, mem), rounds: rounds || 10 }, state: { i: 0, picks: {} } } } },
  { id: 'never', title: 'Nunca nunca', blurb: 'Confiesa lo que hiciste', cat: 'juegos', levels: true, minutes: 10, build: deckOf('yonunca', (p) => p.never, 'never') },
  { id: 'guessmine', title: 'Adivina mi respuesta', blurb: 'Escribe la verdad; que la adivine', cat: 'juegos', levels: true, minutes: 15, build: async ({ level, rounds, mem }) => { const { guess } = await loadPack(); return { kind: 'guessmine', title: '', config: { items: pickFresh(guess[level], Math.min(rounds || 8, guess[level].length), 'guess' + level, (x) => x, mem) }, state: { i: 0 } } } },
  { id: 'twotruths', title: 'Dos verdades y una mentira', blurb: '¿Sabes cuándo te miento?', cat: 'juegos', minutes: 10, build: async () => ({ kind: 'twotruths', title: '', config: {}, state: { round: 0 } }) },
  { id: 'either', title: 'Esto o aquello', blurb: 'Elijan rápido y cuenten coincidencias', cat: 'juegos', minutes: 10, build: async ({ rounds, mem }) => { const { either } = await loadPack(); return { kind: 'either', title: '', config: { items: pickFresh(either, Math.min(rounds || 12, either.length), 'either', (x) => x[0], mem) }, state: { i: 0 } } } },

  // Preguntas
  { id: 'deep', title: 'Preguntas profundas', blurb: 'Las que no salen por teléfono', cat: 'preguntas', levels: true, minutes: 20, build: deckOf('responder', (p) => p.deep, 'deep', 6) },
  { id: 'romantic', title: 'Preguntas románticas', blurb: 'Para acordarse de por qué', cat: 'preguntas', levels: true, minutes: 15, build: deckOf('responder', (p) => p.romantic, 'romantic', 6) },
  { id: 'fun', title: 'Preguntas divertidas', blurb: 'Sin sentido y con risa', cat: 'preguntas', levels: true, minutes: 10, build: deckOf('responder', (p) => p.fun, 'fun', 6) },
  { id: 'spicy', title: 'Preguntas atrevidas', blurb: 'Solo para ustedes dos', cat: 'preguntas', levels: true, minutes: 15, build: deckOf('responder', (p) => p.spicy, 'spicy', 6) },
  { id: 'future', title: 'Preguntas sobre el futuro', blurb: 'Dónde, cuándo y cómo', cat: 'preguntas', levels: true, minutes: 20, build: deckOf('responder', (p) => p.future, 'future', 6) },
  { id: 'confessions', title: 'Noche de confesiones', blurb: 'Se revela cuando los dos escriben', cat: 'preguntas', levels: true, minutes: 20, build: async ({ level, rounds, mem }) => { const { confession } = await loadPack(); return { kind: 'confessions', title: '', config: { items: pickFresh(confession[level], Math.min(rounds || 6, confession[level].length), 'conf' + level, (x) => x, mem) }, state: { i: 0 } } } },
  { id: 'custom', title: 'Nuestras preguntas', blurb: 'Las que escribieron ustedes', cat: 'preguntas', minutes: 10, build: async ({ custom, mem }) => ({ kind: 'deck', title: '', config: { mode: 'responder', items: shuffle(custom).slice(0, 10) }, state: { i: 0 } }) },
  { id: 'questionbank', title: 'Crear preguntas', blurb: 'Añade las tuyas al juego', cat: 'preguntas', collection: 'question', minutes: 5 },

  // Romance
  { id: 'idealdate', title: 'Diseñar nuestra cita ideal', blurb: 'Siete decisiones, un plan', cat: 'romance', minutes: 15, build: async () => ({ kind: 'planner', title: 'Nuestra cita ideal', config: { items: (await loadPack()).idealDate }, state: { i: 0 } }) },
  { id: 'trip', title: 'Planear un viaje juntos', blurb: 'Destino, días y presupuesto', cat: 'romance', minutes: 15, build: async () => ({ kind: 'planner', title: 'Nuestro viaje', config: { items: (await loadPack()).tripPlan }, state: { i: 0 } }) },
  { id: 'dreams', title: 'Nuestra lista de sueños', blurb: 'Lo que harán algún día', cat: 'romance', collection: 'dream', minutes: 10 },
  { id: 'letters', title: 'Cartas para abrir después', blurb: 'Se abren solas en su fecha', cat: 'romance', collection: 'letter', minutes: 10 },
  { id: 'dates', title: 'Fechas especiales', blurb: 'Aniversarios con cuenta atrás', cat: 'romance', collection: 'date', minutes: 5 },
  { id: 'capsule', title: 'Cápsula del tiempo', blurb: 'Para leer dentro de mucho', cat: 'romance', collection: 'capsule', minutes: 10 },
  { id: 'memories', title: 'Recuerdos favoritos', blurb: 'Momentos y fotos guardados', cat: 'romance', collection: 'memory', minutes: 10 },

  // Aventuras y misterios
  { id: 'adventure', title: 'Elegir una aventura', blurb: '4 historias que votan entre los dos', cat: 'aventuras', picker: 'adventure', minutes: 25 },
  { id: 'phonecase', title: 'Lo que guarda un teléfono', blurb: 'Una hora. Un teléfono prestado. Nadie es quien parece', cat: 'misterios', minutes: 60, build: async () => ({ kind: 'phonecase', title: 'Lo que guarda un teléfono', config: { caso: 'nico' }, state: { found: [], unlocked: [], crossed: [] } }) },

  // Retos
  { id: 'rps', title: 'Piedra, papel o tijera', blurb: 'Al mejor de cinco', cat: 'retos', minutes: 5, build: async ({ rounds, mem }) => ({ kind: 'rps', title: '', config: { rounds: rounds || 5 }, state: { i: 0 } }) },
  { id: 'trivia', title: 'Trivia', blurb: 'Cine, música, comida y más', cat: 'retos', minutes: 15, build: async ({ rounds, mem }) => { const { trivia } = await loadPack(); return { kind: 'quiz', title: '', config: { items: pickFresh(trivia, Math.min(rounds || 10, trivia.length), 'trivia', (x) => x.q, mem), seed: newSeed() }, state: { i: 0 } } } },
  { id: 'culture', title: 'Cultura general', blurb: 'Geografía, historia y ciencia', cat: 'retos', minutes: 15, build: async ({ rounds, mem }) => { const { culture } = await loadPack(); return { kind: 'quiz', title: '', config: { items: pickFresh(culture, Math.min(rounds || 10, culture.length), 'culture', (x) => x.q, mem), seed: newSeed() }, state: { i: 0 } } } },
  { id: 'speed', title: 'Competencia de velocidad', blurb: 'El más rápido en acertar gana', cat: 'retos', minutes: 10, build: async ({ rounds, mem }) => { const { trivia, culture } = await loadPack(); return { kind: 'speed', title: '', config: { items: pickFresh([...trivia, ...culture], Math.min(rounds || 8, 20), 'speed', (x) => x.q, mem), seed: newSeed() }, state: { i: 0, at: {} } } } },
  { id: 'riddles', title: 'Adivinanzas', blurb: 'Las resuelven juntos', cat: 'retos', minutes: 15, build: async ({ rounds, mem }) => { const { riddles } = await loadPack(); return { kind: 'riddles', title: '', config: { items: pickFresh(riddles, Math.min(rounds || 8, riddles.length), 'riddles', (x) => x.q, mem) }, state: { i: 0, solved: {} } } } },
  { id: 'memory', title: 'Memoria', blurb: 'Tablero compartido por turnos', cat: 'retos', minutes: 10, build: async () => ({ kind: 'memory', title: '', config: { pairs: 8, seed: newSeed() }, state: { up: [], done: {} } }) },
  { id: 'spot', title: 'Reto de observación', blurb: 'Encuentra el distinto primero', cat: 'retos', minutes: 10, build: async ({ rounds, mem }) => ({ kind: 'spot', title: '', config: { rounds: rounds || 6, seed: newSeed() }, state: { i: 0, at: {} } }) },
  { id: 'words', title: 'Juego de palabras', blurb: 'Una letra, cuatro categorías', cat: 'retos', minutes: 10, build: async ({ mem }) => {
    const { stopLetters, stopCategories } = await loadPack()
    const r = seeded(newSeed())
    return { kind: 'words', title: '', config: { letter: stopLetters[Math.floor(r() * stopLetters.length)], cats: shuffle(stopCategories).slice(0, 4), seconds: 90 }, state: {} }
  } },

  // Creatividad
  { id: 'draw', title: 'Dibujar y adivinar', blurb: 'Lienzo compartido en vivo', cat: 'creatividad', minutes: 15, build: async ({ rounds, mem }) => { const { drawWords } = await loadPack(); return { kind: 'draw', title: '', config: { items: [...drawWords.fácil, ...drawWords.media], rounds: rounds || 4, seed: newSeed() }, state: { i: 0 } } } },
  { id: 'songs', title: 'Adivinar canciones', blurb: 'Pistas escritas, sin tararear', cat: 'creatividad', minutes: 15, build: async ({ rounds, mem }) => ({ kind: 'clues', title: '', config: { items: (await loadPack()).songs, rounds: rounds || 4, seed: newSeed() }, state: { i: 0 } }) },
  { id: 'movies', title: 'Películas sin decir el nombre', blurb: 'Descríbela como puedas', cat: 'creatividad', minutes: 15, build: async ({ rounds, mem }) => ({ kind: 'clues', title: '', config: { items: (await loadPack()).movies, rounds: rounds || 4, seed: newSeed() }, state: { i: 0 } }) },
  { id: 'characters', title: 'Adivinar personajes', blurb: 'Reales o inventados', cat: 'creatividad', minutes: 15, build: async ({ rounds, mem }) => ({ kind: 'clues', title: '', config: { items: (await loadPack()).characters, rounds: rounds || 4, seed: newSeed() }, state: { i: 0 } }) },
  { id: 'places', title: 'Adivinar lugares', blurb: 'Con pistas y Google Maps', cat: 'creatividad', minutes: 15, build: async ({ rounds, mem }) => {
    const { places } = await loadPack()
    return { kind: 'places', title: '', config: {
      items: pickFresh(places, Math.min(rounds || 6, places.length), 'places', (x) => x.name, mem).map((p) => ({ name: p.name, lat: p.lat, lng: p.lng, clues: p.clues, options: shuffle([p.name, ...p.wrong]) })),
    }, state: { i: 0 } }
  } },
  { id: 'color', title: 'Colorear juntos', blurb: 'Casi cincuenta dibujos, se pinta tocando', cat: 'creatividad', minutes: 20, build: async () => ({ kind: 'color', title: '', config: {}, state: { manchas: [] } }) },
  { id: 'story', title: 'Historia alternando frases', blurb: 'Una frase cada uno', cat: 'creatividad', minutes: 15, build: async () => ({ kind: 'story', title: '', config: { start: shuffle((await loadPack()).storyStarts)[0] }, state: { lines: [] } }) },
  { id: 'photos', title: 'Batalla de fotografías', blurb: 'Busquen, suban y voten', cat: 'creatividad', minutes: 15, build: async ({ rounds, mem }) => { const { photoPrompts } = await loadPack(); return { kind: 'photos', title: '', config: { items: pickFresh(photoPrompts, Math.min(rounds || 4, photoPrompts.length), 'photos', (x) => x, mem) }, state: { i: 0 } } } },
  { id: 'search', title: 'Competencia de búsquedas', blurb: 'La imagen más ridícula gana', cat: 'creatividad', minutes: 15, build: async ({ rounds, mem }) => { const { searchPrompts } = await loadPack(); return { kind: 'search', title: '', config: { items: pickFresh(searchPrompts, Math.min(rounds || 4, searchPrompts.length), 'search', (x) => x, mem) }, state: { i: 0 } } } },

  // Arcade
  { id: 'bomba2', title: 'La bomba', blurb: 'Cinco niveles. Tú ves el artefacto, ella tiene el manual', cat: 'arcade', minutes: 25,
    build: async () => ({ kind: 'bomba2', title: 'La bomba', config: { nivel: 1, seed: newSeed() }, state: { nivel: 1, resueltos: [], fallos: 0 } }) },
  { id: 'maze', title: 'Dos salidas', blurb: 'Uno es luz, el otro sombra. Nadie sale solo', cat: 'arcade', minutes: 15, build: async ({ rounds, mem }) => {
    const seed = newSeed()
    return { kind: 'maze', title: 'Dos salidas', config: { seed, nivel: rounds >= 10 ? 2 : 1 }, state: { pasos: 0 } }
  } },

  { id: 'casofaro', title: 'El faro de Punta Niebla', blurb: 'Uno se queda en el faro, el otro baja al pueblo', cat: 'misterios', minutes: 65, build: async () => ({ kind: 'caso', title: 'El faro de Punta Niebla', config: { caso: 'faro' }, state: { fichas: [], abiertos: [] } }) },
  { id: 'casoteatro', title: 'Butaca 14, segundo acto', blurb: 'Uno entre bambalinas, el otro en el foso', cat: 'misterios', minutes: 65, build: async () => ({ kind: 'caso', title: 'Butaca 14, segundo acto', config: { caso: 'teatro' }, state: { fichas: [], abiertos: [] } }) },
  { id: 'casoinvernadero', title: 'El invernadero de la doctora Ibáñez', blurb: 'Uno en la casa, el otro en el campo', cat: 'misterios', minutes: 65, build: async () => ({ kind: 'caso', title: 'El invernadero de la doctora Ibáñez', config: { caso: 'invernadero' }, state: { fichas: [], abiertos: [] } }) },
  { id: 'casofinde', title: 'El fin de semana', blurb: 'Un teléfono, un portátil y una hora', cat: 'misterios', minutes: 60, build: async () => ({ kind: 'caso', title: 'El fin de semana', config: { caso: 'finde' }, state: { fichas: [], abiertos: [] } }) },
  { id: 'billar', title: 'Billar', blurb: 'Ocho bolas, apuntas arrastrando', cat: 'arcade', minutes: 20, build: async () => ({ kind: 'billar', title: '', config: { seed: newSeed() }, state: {} }) },
  { id: 'pong', title: 'Cup pong', blurb: 'Diez vasos, el primero que los limpie', cat: 'arcade', minutes: 10, build: async () => ({ kind: 'pong', title: '', config: { seed: newSeed() }, state: {} }) },
  { id: 'skee', title: 'Skeeball', blurb: 'Nueve bolas, la del centro vale cien', cat: 'arcade', minutes: 10, build: async () => ({ kind: 'skee', title: '', config: { seed: newSeed() }, state: {} }) },
  { id: 'canasta', title: 'Canasta', blurb: 'El aro se mueve después de cada tiro', cat: 'arcade', minutes: 10, build: async () => ({ kind: 'canasta', title: '', config: { seed: newSeed() }, state: {} }) },
  { id: 'sopa', title: 'Sopa contrarreloj', blurb: 'Los dos en la misma rejilla, tres minutos', cat: 'arcade', minutes: 5, build: async () => ({ kind: 'sopa', title: '', config: { seed: newSeed() }, state: {} }) },
  { id: 'anagramas', title: 'Anagramas', blurb: 'Las que repitáis no cuentan', cat: 'arcade', minutes: 5, build: async () => {
    const madre = MADRES[Math.floor(Math.random() * MADRES.length)]
    return { kind: 'anagramas', title: '', config: { madre, letras: shuffle([...madre]) }, state: {} }
  } },
  { id: 'spot7', title: 'Las diferencias', blurb: 'La misma escena, pero no igual. Hay que describírsela', cat: 'arcade', minutes: 10, build: async ({ rounds, mem }) => ({ kind: 'spot7', title: 'Las diferencias', config: { seed: newSeed(), cambios: rounds >= 10 ? 7 : 5 }, state: { halladas: [] } }) },

  // Sorpresa
  { id: 'datenight', title: 'Date Night', blurb: 'Una cita completa, por etapas', cat: 'sorpresa', minutes: 45 },
  { id: 'surprise', title: 'Sorpresa al azar', blurb: 'Una propuesta para ahora mismo', cat: 'sorpresa', minutes: 5, build: async () => ({ kind: 'surprise', title: 'Sorpresa', config: { text: shuffle((await loadPack()).surprises)[0] }, state: {} }) },
]

export const byId = (id: string) => ACTIVITIES.find((a) => a.id === id)
export const inCat = (c: Category) => ACTIVITIES.filter((a) => a.cat === c)
export const LEVELS: { v: Level; t: string }[] = [{ v: 'suave', t: 'Suave' }, { v: 'media', t: 'Media' }, { v: 'intensa', t: 'Intensa' }]
