import { loadPack } from '../content/packs'
export { shuffle } from '../lib/util'
export const surprisesPick = async () => {
  const { surprises } = await loadPack()
  return surprises[Math.floor(Math.random() * surprises.length)]
}
