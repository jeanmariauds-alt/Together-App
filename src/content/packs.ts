/**
 * Todo el contenido (preguntas, trivia, misterios…) se carga aparte y solo cuando
 * hace falta, para que la primera pantalla abra rápido con datos móviles.
 */
export type Pack = Awaited<ReturnType<typeof loadPack>>

let cached: Promise<Awaited<ReturnType<typeof read>>> | null = null
const read = async () => {
  const [prompts, challenges, creative] = await Promise.all([
    import('./prompts'), import('./challenges'), import('./creative'),
  ])
  return { ...prompts, ...challenges, ...creative }
}
export const loadPack = () => (cached ??= read())
