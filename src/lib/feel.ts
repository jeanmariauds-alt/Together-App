/** Sonido y vibración: tonos cortos generados al vuelo, sin archivos que descargar. */
import { store } from './util'

let on = store.get('feel', true)
export const feelOn = () => on
export const setFeel = (v: boolean) => { on = v; store.set('feel', v) }

let ctx: AudioContext | null = null
const audio = () => {
  if (!on) return null
  try { ctx ??= new (window.AudioContext || (window as any).webkitAudioContext)() } catch { return null }
  if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
  return ctx
}

function tone(freq: number, start: number, len: number, gain = 0.06) {
  const c = audio()
  if (!c) return
  const o = c.createOscillator(), g = c.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(freq, c.currentTime + start)
  g.gain.setValueAtTime(0, c.currentTime + start)
  g.gain.linearRampToValueAtTime(gain, c.currentTime + start + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + len)
  o.connect(g); g.connect(c.destination)
  o.start(c.currentTime + start); o.stop(c.currentTime + start + len + 0.02)
}

const buzz = (p: number | number[]) => { if (on) try { navigator.vibrate?.(p) } catch { /* no todos lo tienen */ } }

/** Cada aviso suena distinto para reconocerlo sin mirar. */
export const feel = {
  tap: () => buzz(8),
  ok: () => { tone(660, 0, 0.1); tone(880, 0.07, 0.14); buzz(14) },
  win: () => { tone(523, 0, 0.12); tone(659, 0.09, 0.12); tone(784, 0.18, 0.22); buzz([14, 50, 22]) },
  fail: () => { tone(300, 0, 0.16, 0.05); tone(220, 0.1, 0.2, 0.05); buzz([26, 40, 26]) },
  reveal: () => { tone(740, 0, 0.09, 0.045); tone(988, 0.06, 0.16, 0.045); buzz(12) },
  arrive: () => { tone(880, 0, 0.09, 0.04); tone(1175, 0.08, 0.13, 0.04); buzz([10, 40, 10]) },
}
