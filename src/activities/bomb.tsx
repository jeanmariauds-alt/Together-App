import { useEffect, useRef, useState } from 'react'
import { Anchor, Bell, BookOpen, Cloud, Crown, Feather, Flame, Ghost, Key, Leaf, Moon, Star, Timer, Zap } from 'lucide-react'
import { Card, cx, useTick } from '../ui/kit'
import { Done } from './shared'
import { COLOR_HEX, COLUMNS, SCREEN_WORDS, solution, type Module, type Symbol } from '../content/bomb'
import { useRoom } from '../lib/room'
import type { Game } from '../lib/room'
import { feel } from '../lib/feel'
import { mmss } from '../lib/util'

const ICON: Record<Symbol, typeof Star> = { ancla: Anchor, campana: Bell, rayo: Zap, nube: Cloud, corona: Crown, pluma: Feather, llama: Flame, fantasma: Ghost, llave: Key, hoja: Leaf, luna: Moon, estrella: Star }
const Sym = ({ s, size = 26 }: { s: Symbol; size?: number }) => { const I = ICON[s]; return <I size={size} /> }

/**
 * Uno tiene el artefacto y el otro el manual. Nadie puede ver la pantalla del otro:
 * hay que describirlo todo en voz alta antes de que se acabe el tiempo.
 */
export function Bomb({ g }: { g: Game }) {
  const r = useRoom()
  const mods: Module[] = g.cfg.mods ?? []
  const endsAt: number = g.st.endsAt ?? 0
  const solved: number[] = g.st.solved ?? []
  const strikes: number = g.st.strikes ?? 0
  // Quien abre la actividad maneja el artefacto; a la siguiente partida se cambian
  const tecnico = g.me === (g.cfg.tecnico ?? g.s.created_by)
  const [open, setOpen] = useState(0)
  const left = endsAt - r.now()
  const done = solved.length >= mods.length
  const boom = strikes >= 3 || (endsAt > 0 && left <= 0)
  const over = done || boom

  useEffect(() => { if (!endsAt && g.s.status === 'active') void g.set((st) => (st.endsAt ? st : { ...st, endsAt: r.now() + (g.cfg.seconds ?? 300) * 1000 })) }, [endsAt]) // eslint-disable-line
  useTick(250, !over && endsAt > 0)
  useEffect(() => { if (over && g.s.status === 'active') void g.finish(done ? `Desactivada con ${mmss(Math.max(0, left))} de sobra` : strikes >= 3 ? 'Tres errores' : 'Se acabó el tiempo') }, [over]) // eslint-disable-line

  const fallo = () => { feel.fail(); void g.set((st) => ({ ...st, strikes: (st.strikes ?? 0) + 1 })) }
  const acierto = (i: number) => { feel.ok(); void g.set((st) => ({ ...st, solved: [...new Set([...(st.solved ?? []), i])] })) }

  if (g.s.status === 'done' || over) {
    return (
      <Done g={g}>
        <Card className={cx('a-pop grid justify-items-center gap-2 text-center', done ? 'border-good/50' : 'border-bad/50')}>
          <p className="font-display text-3xl font-semibold">{done ? '¡Desactivada!' : strikes >= 3 ? 'Tres errores' : 'Se acabó el tiempo'}</p>
          <p className="text-soft">{done ? `Quedaban ${mmss(Math.max(0, left))} y ${3 - strikes} vidas.` : 'Pum.'}</p>
          <p className="text-sm text-soft">{solved.length} de {mods.length} módulos resueltos</p>
        </Card>
      </Done>
    )
  }

  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3">
        <span className={cx('flex items-center gap-2 rounded-full border px-3 py-1.5 font-display text-lg font-bold tabular-nums',
          left < 60000 ? 'border-bad text-bad' : 'border-line')}><Timer size={16} />{mmss(Math.max(0, left))}</span>
        <span className="flex gap-1">{[0, 1, 2].map((i) => <i key={i} className={cx('size-3 rounded-full', i < strikes ? 'bg-bad' : 'bg-line')} />)}</span>
        <span className="ml-auto text-sm text-soft">{solved.length}/{mods.length}</span>
      </div>

      <Card className={cx('text-center', tecnico ? 'bg-accent/10' : '')}>
        <p className="font-semibold">{tecnico ? 'Tú tienes el artefacto' : 'Tú tienes el manual'}</p>
        <p className="mt-1 text-sm text-soft">{tecnico ? `Descríbele a ${g.youName} lo que ves. No toques nada sin que te lo diga.` : `${g.names[g.you]} no puede ver esto. Pregúntale qué hay delante.`}</p>
      </Card>

      <div className="flex gap-2 overflow-x-auto no-bar">
        {mods.map((m, i) => (
          <button key={i} onClick={() => setOpen(i)}
            className={cx('min-h-11 shrink-0 rounded-full border px-4 text-sm font-medium transition',
              solved.includes(i) ? 'border-good/60 bg-good/15 text-good' : open === i ? 'border-accent bg-accent/15' : 'border-line bg-card text-soft')}>
            {i + 1}. {label(m.kind)}{solved.includes(i) ? ' ✓' : ''}
          </button>
        ))}
      </div>

      {solved.includes(open)
        ? <Card className="grid justify-items-center gap-1 py-8 text-center text-good"><p className="font-display text-xl font-semibold">Módulo resuelto</p></Card>
        : tecnico
          ? <Device m={mods[open]} onOk={() => acierto(open)} onFail={fallo} digit={() => Math.max(0, Math.ceil((endsAt - r.now()) / 1000)) % 10} />
          : <Manual m={mods[open]} />}
    </div>
  )
}

const label = (k: Module['kind']) => (k === 'cables' ? 'Cables' : k === 'boton' ? 'Botón' : k === 'simbolos' ? 'Símbolos' : 'Pantalla')

// ---------------------------------------------------------------- el artefacto
function Device({ m, onOk, onFail, digit }: { m: Module; onOk: () => void; onFail: () => void; digit: () => number }) {
  const [seq, setSeq] = useState<Symbol[]>([])
  const held = useRef(0)
  const sol = solution(m)
  useEffect(() => setSeq([]), [m])

  if (m.kind === 'cables') return (
    <Card className="grid gap-3">
      <p className="text-sm text-soft">{m.wires.length} cables. Dile los colores de arriba abajo.</p>
      <div className="grid gap-2">
        {m.wires.map((c, i) => (
          <button key={i} onClick={() => (i === sol.cut ? onOk() : onFail())}
            className="flex min-h-14 items-center gap-3 rounded-2xl border border-line bg-card px-4 transition active:scale-[.98]">
            <span className="w-6 text-sm text-soft">{i + 1}</span>
            <span className="h-3 flex-1 rounded-full" style={{ background: COLOR_HEX[c], boxShadow: c === 'negro' ? 'inset 0 0 0 1px rgb(255 255 255/.25)' : undefined }} />
            <span className="text-sm capitalize text-soft">{c}</span>
          </button>
        ))}
      </div>
    </Card>
  )

  if (m.kind === 'boton') return (
    <Card className="grid justify-items-center gap-4 py-6">
      <button
        onPointerDown={() => { held.current = Date.now() }}
        onPointerUp={() => {
          const long = Date.now() - held.current > 700
          if (!long) return sol.press === 'tocar' ? onOk() : onFail()
          if (sol.press !== 'mantener') return onFail()
          digit() === sol.digit ? onOk() : onFail()
        }}
        className="grid size-40 place-items-center rounded-full font-display text-xl font-bold text-[#1a1430] shadow-lg transition active:scale-95"
        style={{ background: COLOR_HEX[m.color] }}>
        {m.word}
      </button>
      <p className="text-center text-sm text-soft">Un toque, o mantenlo pulsado y suéltalo cuando toque. El dígito que importa es el último del reloj de arriba.</p>
    </Card>
  )

  if (m.kind === 'simbolos') return (
    <Card className="grid gap-3">
      <p className="text-sm text-soft">Púlsalos en el orden que te diga.</p>
      <div className="grid grid-cols-2 gap-2">
        {m.shown.map((s) => {
          const i = seq.indexOf(s)
          return (
            <button key={s} disabled={i >= 0} onClick={() => {
              const next = [...seq, s]
              if (sol.order![next.length - 1] !== s) { setSeq([]); return onFail() }
              setSeq(next)
              if (next.length === m.shown.length) onOk()
            }} className={cx('grid aspect-[3/2] place-items-center rounded-2xl border transition active:scale-95',
              i >= 0 ? 'border-good/60 bg-good/15 text-good' : 'border-line bg-card')}>
              <Sym s={s} size={34} />
            </button>
          )
        })}
      </div>
    </Card>
  )

  return (
    <Card className="grid gap-4">
      <div className="grid place-items-center rounded-2xl bg-[#101a14] py-6">
        <p className="font-display text-3xl font-bold tracking-widest text-[#8fe0bd]">{m.screen}</p>
      </div>
      <div className="grid gap-2">
        {m.options.map((o, i) => (
          <button key={o} onClick={() => (i === sol.option ? onOk() : onFail())}
            className="min-h-14 rounded-2xl border border-line bg-card font-semibold transition active:scale-[.98]">{o}</button>
        ))}
      </div>
    </Card>
  )
}

// ---------------------------------------------------------------- el manual
function Manual({ m }: { m: Module }) {
  return (
    <Card className="grid gap-3 bg-[#fbf7ef] text-[#2b2545]">
      <p className="flex items-center gap-2 font-display text-lg font-semibold"><BookOpen size={18} /> Manual · {label(m.kind)}</p>
      {m.kind === 'cables' && (
        <div className="grid gap-3 text-[15px]">
          <Rule t="Con 3 cables" l={['Si no hay ninguno rojo, corta el segundo.', 'Si no, y el último es blanco, corta el último.', 'Si no, y hay más de un azul, corta el último azul.', 'Si no, corta el último.']} />
          <Rule t="Con 4 cables" l={['Si hay más de un rojo, corta el último rojo.', 'Si no, y el último es amarillo y no hay rojos, corta el primero.', 'Si no, y hay exactamente un azul, corta el primero.', 'Si no, corta el último.']} />
          <Rule t="Con 5 cables" l={['Si el último es negro, corta el cuarto.', 'Si no, y hay un rojo y más de un amarillo, corta el primero.', 'Si no, corta el segundo.']} />
          <Rule t="Con 6 cables" l={['Si no hay ningún amarillo, corta el tercero.', 'Si no, y hay un amarillo y más de un blanco, corta el cuarto.', 'Si no, corta el último.']} />
        </div>
      )}
      {m.kind === 'boton' && (
        <div className="grid gap-3 text-[15px]">
          <Rule t="¿Tocar o mantener?" l={['Si pone DETENER y el botón es azul, mantener.', 'Si pone ESPERA y el botón es rojo, mantener.', 'Si el botón es blanco, mantener.', 'En cualquier otro caso, un toque y ya.']} />
          <Rule t="Si hay que mantener, suéltalo cuando el último número del reloj sea…" l={['Botón azul: un 4.', 'Botón rojo: un 1.', 'Cualquier otro color: un 5.']} />
        </div>
      )}
      {m.kind === 'simbolos' && (
        <div className="grid gap-3 text-[15px]">
          <p>Busca la columna que tenga los cuatro símbolos que él ve. Luego díselos en el orden de esa columna, de arriba abajo.</p>
          <div className="grid grid-cols-3 gap-2">
            {COLUMNS.map((col, i) => (
              <div key={i} className="grid gap-2 rounded-xl border border-[#2b2545]/15 p-2">
                <p className="text-center text-xs font-semibold opacity-60">Columna {i + 1}</p>
                {col.map((s) => <span key={s} className="grid place-items-center"><Sym s={s} size={22} /></span>)}
              </div>
            ))}
          </div>
        </div>
      )}
      {m.kind === 'palabras' && (
        <div className="grid gap-2 text-[15px]">
          <p>Pregúntale qué palabra sale en la pantalla verde. Dile que pulse el botón que diga:</p>
          <ul className="grid gap-1">
            {Object.entries(SCREEN_WORDS).map(([k, v]) => <li key={k} className="flex justify-between border-b border-[#2b2545]/10 py-1"><b>{k}</b><span>{v}</span></li>)}
          </ul>
        </div>
      )}
    </Card>
  )
}

const Rule = ({ t, l }: { t: string; l: string[] }) => (
  <div>
    <p className="mb-1 font-semibold">{t}</p>
    <ul className="grid gap-1 pl-4">{l.map((x, i) => <li key={i} className="list-disc">{x}</li>)}</ul>
  </div>
)

