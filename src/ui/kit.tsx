import { useEffect, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react'
import { ChevronLeft, X } from 'lucide-react'
import type { Slot } from '../lib/types'
import { COLORES } from '../content/avatares'
import { alCambiarCaras, caraDe } from '../lib/caras'

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')
export { cx }

/**
 * Un toque repetido sin querer no debe contar dos veces: pasa con el pulgar y
 * con las pantallas que tardan en responder, y en un juego por turnos eso salta
 * rondas o abre dos partidas. Dos reglas: nada de dos toques en 350 ms, y si lo
 * que hace el botón tarda, queda bloqueado hasta que termine.
 */
export function useUnSoloToque(onClick?: (e: React.MouseEvent<HTMLButtonElement>) => unknown) {
  const [ocupado, setOcupado] = useState(false)
  const ultimo = useRef(-Infinity)   // en 0 se tragaría el primer toque de la pantalla
  const vivo = useRef(true)
  useEffect(() => () => { vivo.current = false }, [])
  const pulsar = (e: React.MouseEvent<HTMLButtonElement>) => {
    const ahora = performance.now()
    if (ocupado || ahora - ultimo.current < 350) return
    ultimo.current = ahora
    const res = onClick?.(e) as Promise<unknown> | undefined
    if (res && typeof res.then === 'function') {
      setOcupado(true)
      void res.finally(() => { if (vivo.current) setOcupado(false) })
    }
  }
  return { pulsar, ocupado }
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { look?: 'main' | 'soft' | 'plain' | 'danger'; busy?: boolean; wide?: boolean }
export function Btn({ look = 'main', busy, wide, className, disabled, onClick, children, ...p }: BtnProps) {
  const { pulsar, ocupado } = useUnSoloToque(onClick)
  return (
    <button type="button" {...p} onClick={pulsar} disabled={disabled || busy || ocupado} aria-busy={busy || ocupado || undefined}
      className={cx('inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 font-semibold transition active:scale-[.97] disabled:opacity-45 disabled:active:scale-100',
        wide && 'w-full', look === 'main' && 'bg-accent text-on', look === 'soft' && 'border border-line bg-card text-ink',
        look === 'plain' && 'text-soft', look === 'danger' && 'border border-bad/40 text-bad', className)}>
      {children}
    </button>
  )
}

export function IconBtn({ label, children, className, onClick, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  const { pulsar, ocupado } = useUnSoloToque(onClick)
  return <button type="button" aria-label={label} title={label} {...p} onClick={pulsar} disabled={p.disabled || ocupado} className={cx('grid size-12 shrink-0 place-items-center rounded-full transition active:scale-90 disabled:opacity-40', className)}>{children}</button>
}

export const Card = ({ className, children }: { className?: string; children: ReactNode }) => <div className={cx('rounded-3xl border border-line bg-card p-5', className)}>{children}</div>

/** Selector grande para el pulgar. */
export function Choice({ on, tone, className, onClick, children, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { on?: boolean; tone?: 'good' | 'bad' }) {
  const { pulsar, ocupado } = useUnSoloToque(onClick)
  return (
    <button type="button" aria-pressed={on} {...p} onClick={pulsar} disabled={p.disabled || ocupado}
      className={cx('min-h-14 w-full rounded-2xl border px-4 py-3 text-left font-medium transition active:scale-[.98] disabled:active:scale-100',
        tone === 'good' ? 'border-good bg-good/15' : tone === 'bad' ? 'border-bad bg-bad/15' : on ? 'border-accent bg-accent/20' : 'border-line bg-card', className)}>
      {children}
    </button>
  )
}

export function Chips<T extends string | number>({ value, options, onChange, label }: { value: T; options: { v: T; t: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={String(o.v)} type="button" role="radio" aria-checked={o.v === value} onClick={() => onChange(o.v)}
          className={cx('min-h-11 rounded-full border px-4 text-[15px] font-medium transition active:scale-95', o.v === value ? 'border-accent bg-accent text-on' : 'border-line bg-card')}>{o.t}</button>
      ))}
    </div>
  )
}

const field = 'w-full rounded-2xl border border-line bg-card px-4 py-3 outline-none focus:border-accent'
export function Field({ label, hint, className, ...p }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  return <label className="block"><span className="mb-1.5 block text-sm font-medium text-soft">{label}</span><input {...p} className={cx(field, 'min-h-13', className)} />{hint && <span className="mt-1.5 block text-sm text-soft">{hint}</span>}</label>
}
export function Area({ label, className, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return <label className="block"><span className="mb-1.5 block text-sm font-medium text-soft">{label}</span><textarea rows={3} {...p} className={cx(field, 'resize-none', className)} /></label>
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    ref.current?.focus()
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', esc)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', esc); document.body.style.overflow = ''; before?.focus?.() }
  }, []) // eslint-disable-line
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button aria-label="Cerrar" className="a-fade absolute inset-0 bg-black/55" onClick={onClose} />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}
        className="a-sheet safe-b relative max-h-[88dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-t-[2rem] border border-b-0 border-line bg-raise px-5 pt-4 outline-none">
        <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-2xl font-semibold">{title}</h2><IconBtn label="Cerrar" onClick={onClose} className="-mr-2 text-soft"><X size={22} /></IconBtn></div>
        {children}
      </div>
    </div>
  )
}

export function TopBar({ title, onBack, right }: { title: string; onBack: () => void; right?: ReactNode }) {
  return (
    <header className="safe-t sticky top-0 z-30 -mx-4 mb-3 flex items-center gap-1 px-2 pb-2 glass">
      <IconBtn label="Volver" onClick={onBack}><ChevronLeft size={26} /></IconBtn>
      <h1 className="min-w-0 flex-1 truncate text-xl font-semibold">{title}</h1>{right}
    </header>
  )
}

export const slotColor = (s: Slot) => (s === 1 ? 'var(--one)' : 'var(--two)')
/** Avatar. Lo de serie es la inicial sobre el color del puesto; lo que hayan
 *  desbloqueado con los puntos cambia el color, el fondo, el marco y el adorno. */
export function Orb({ slot, name, size = 40, dim, look }: {
  slot: Slot; name: string; size?: number; dim?: boolean
  look?: { color?: string; fondo?: string; marco?: string; adorno?: string }
}) {
  const [, redibuja] = useState(0)
  useEffect(() => alCambiarCaras(() => redibuja((n) => n + 1)), [])
  look = look ?? caraDe(slot)
  const base = look?.color && look.color !== 'propio' ? (COLORES[look.color] ?? slotColor(slot)) : slotColor(slot)
  const fondo =
    look?.fondo === 'degradado' ? `linear-gradient(145deg, ${base}, color-mix(in srgb, ${base} 45%, #000))`
    : look?.fondo === 'lunares' ? `radial-gradient(circle at 30% 30%, rgba(255,255,255,.55) 12%, transparent 13%), radial-gradient(circle at 70% 65%, rgba(255,255,255,.4) 10%, transparent 11%), ${base}`
    : look?.fondo === 'rayas' ? `repeating-linear-gradient(135deg, ${base} 0 ${size * 0.12}px, color-mix(in srgb, ${base} 60%, #000) ${size * 0.12}px ${size * 0.24}px)`
    : look?.fondo === 'noche' ? `radial-gradient(circle at 25% 25%, #fff 6%, transparent 7%), radial-gradient(circle at 68% 40%, #fff 4%, transparent 5%), radial-gradient(circle at 45% 72%, #fff 5%, transparent 6%), linear-gradient(160deg, #2b2a66, ${base})`
    : look?.fondo === 'olas' ? `repeating-radial-gradient(circle at 50% 120%, color-mix(in srgb, ${base} 70%, #fff) 0 ${size * 0.1}px, ${base} ${size * 0.1}px ${size * 0.2}px)`
    : base
  const marco =
    look?.marco === 'fino' ? `0 0 0 ${Math.max(1, size * 0.045)}px var(--ink)`
    : look?.marco === 'doble' ? `0 0 0 ${Math.max(1, size * 0.04)}px var(--bg), 0 0 0 ${Math.max(2, size * 0.085)}px var(--ink)`
    : look?.marco === 'punteado' ? `0 0 0 ${Math.max(1, size * 0.05)}px color-mix(in srgb, var(--ink) 55%, transparent)`
    : look?.marco === 'brillo' ? `0 0 0 ${Math.max(1, size * 0.045)}px #f2c230, 0 0 ${size * 0.5}px #f2c230`
    : 'none'
  const adorno = look?.adorno && look.adorno !== 'inicial' && look.adorno !== 'nada'
    ? ({ corazon: '♥', estrella: '★', luna: '☾', rayo: '⚡', corona: '♛' } as Record<string, string>)[look.adorno]
    : null
  const dentro = look?.adorno === 'nada' ? '' : adorno ?? (name.trim()[0] ?? '?').toUpperCase()
  return (
    <span aria-hidden className="inline-grid shrink-0 place-items-center rounded-full font-display font-bold transition-opacity"
      style={{
        width: size, height: size, fontSize: size * (adorno ? 0.5 : 0.42), background: fondo, color: 'var(--bg)',
        opacity: dim ? 0.4 : 1,
        boxShadow: dim ? 'none' : [marco, `0 0 ${size * 0.6}px color-mix(in srgb, ${base} 45%, transparent)`].filter((x) => x !== 'none').join(', '),
      }}>
      {dentro}
    </span>
  )
}

export function Bar({ value, tone = 'var(--accent)' }: { value: number; tone?: string }) {
  return <div className="h-1.5 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.min(100, Math.max(0, value * 100))}%`, background: tone }} /></div>
}

/** Reloj que se redibuja solo mientras hace falta. */
export function useTick(ms: number, on = true) {
  const [, set] = useState(0)
  useEffect(() => { if (!on) return; const t = setInterval(() => set((n) => n + 1), ms); return () => clearInterval(t) }, [ms, on])
}

export const Spinner = ({ label = 'Cargando' }: { label?: string }) => (
  <div role="status" className="grid place-items-center gap-4 py-16 text-soft"><span className="flex gap-2"><i className="a-breathe size-4 rounded-full bg-one" /><i className="a-breathe size-4 rounded-full bg-two [animation-delay:.5s]" /></span>{label}</div>
)

export const Empty = ({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) => (
  <div className="grid justify-items-center gap-2 px-6 py-10 text-center text-soft"><span className="mb-1 text-accent">{icon}</span><p className="font-display text-xl font-semibold text-ink">{title}</p>{children}</div>
)

/** Confirmación propia (los diálogos nativos cortan la conexión en iOS). */
export function Confirm({ title, text, action, onYes, onClose }: { title: string; text: string; action: string; onYes: () => void; onClose: () => void }) {
  return <Sheet title={title} onClose={onClose}><p className="mb-5 text-soft">{text}</p><div className="grid gap-2"><Btn look="danger" wide onClick={() => { onClose(); onYes() }}>{action}</Btn><Btn look="soft" wide onClick={onClose}>Cancelar</Btn></div></Sheet>
}
