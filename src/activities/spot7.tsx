import { useEffect, useMemo, useState } from 'react'
import { Armchair, BookOpen, Cat, Clock, Coffee, Flower2, Guitar, Heart, Key, Lamp, Moon, Music, Star, Umbrella } from 'lucide-react'
import { Card, cx } from '../ui/kit'
import { Done } from './shared'
import type { Game } from '../lib/room'
import { feel } from '../lib/feel'
import { seeded } from '../lib/util'
import { mmss } from '../lib/util'
import { useRoom } from '../lib/room'
import { useTick } from '../ui/kit'

const PIEZAS = [Armchair, BookOpen, Cat, Clock, Coffee, Flower2, Guitar, Heart, Key, Lamp, Moon, Music, Star, Umbrella]
const TONOS = ['#ff9fb6', '#ffc94d', '#8fe0bd', '#7fa8ff', '#c9a37a', '#f0b6e4', '#a884f3', '#7fd0e0']

interface Pieza { i: number; x: number; y: number; s: number; rot: number; c: number }

/** Dos versiones de la misma escena. Ninguno ve la del otro: hay que describirla. */
function escena(seed: number, cuantas: number) {
  const r = seeded(seed)
  const piezas: Pieza[] = []
  const cols = 3, filas = 4
  const huecos = Array.from({ length: cols * filas }, (_, i) => i)
  // Cada objeto distinto: así se pueden nombrar en voz alta sin líos
  const libres = PIEZAS.map((_, i) => i)
  // Se calcula antes: las dos listas se van vaciando dentro del bucle
  const total = Math.min(cuantas, libres.length, huecos.length)
  for (let k = 0; k < total; k++) {
    const h = huecos.splice(Math.floor(r() * huecos.length), 1)[0]
    piezas.push({
      i: libres.splice(Math.floor(r() * libres.length), 1)[0],
      x: (h % cols) * 32 + 14 + r() * 6,
      y: Math.floor(h / cols) * 24 + 13 + r() * 5,
      s: 11 + r() * 5, rot: Math.round(r() * 36 - 18), c: Math.floor(r() * TONOS.length),
    })
  }
  return piezas
}

function variante(base: Pieza[], seed: number, cambios: number) {
  const r = seeded(seed + 999)
  const b = base.map((p) => ({ ...p }))
  const quienes: number[] = []
  while (quienes.length < cambios) { const i = Math.floor(r() * b.length); if (!quienes.includes(i)) quienes.push(i) }
  for (const i of quienes) {
    const tipo = Math.floor(r() * 4)
    if (tipo === 0) b[i].c = (b[i].c + 1 + Math.floor(r() * (TONOS.length - 1))) % TONOS.length
    else if (tipo === 1) b[i].s = b[i].s * (r() < 0.5 ? 0.62 : 1.5)
    else if (tipo === 2) b[i].rot = b[i].rot + (r() < 0.5 ? -55 : 55)
    else {
      const fuera = PIEZAS.map((_, k) => k).filter((k) => !b.some((q) => q.i === k))
      b[i].i = fuera.length ? fuera[Math.floor(r() * fuera.length)] : (b[i].i + 1) % PIEZAS.length
    }
  }
  return { piezas: b, cambiadas: quienes.sort((x, y) => x - y) }
}

export function Spot7({ g }: { g: Game }) {
  const r = useRoom()
  const total: number = g.cfg.cambios ?? 5
  const base = useMemo(() => escena(g.cfg.seed ?? 1, 10), [g.cfg.seed])
  const { piezas: otras, cambiadas } = useMemo(() => variante(base, g.cfg.seed ?? 1, total), [base, g.cfg.seed, total])
  const soyA = g.me === (g.cfg.primero ?? g.s.created_by)
  const mias = soyA ? base : otras
  const halladas: number[] = g.st.halladas ?? []
  const endsAt: number = g.st.endsAt ?? 0
  const left = endsAt - r.now()
  const listo = halladas.length >= total
  useTick(500, !listo && endsAt > 0)
  useEffect(() => { if (!endsAt && g.s.status === 'active') void g.set((st) => (st.endsAt ? st : { ...st, endsAt: r.now() + 1 })) }, [endsAt]) // eslint-disable-line
  useEffect(() => { if (listo && g.s.status === 'active') { feel.win(); void g.finish(`${total} diferencias en ${mmss(Math.max(0, r.now() - endsAt))}`) } }, [listo]) // eslint-disable-line
  const [fallo, setFallo] = useState(-1)

  const tocar = (i: number) => {
    if (halladas.includes(i)) return
    if (!cambiadas.includes(i)) { feel.fail(); setFallo(i); setTimeout(() => setFallo(-1), 600); return }
    feel.ok()
    void g.set((st) => ({ ...st, halladas: [...new Set([...(st.halladas ?? []), i])] }))
  }

  if (g.s.status === 'done' || listo) return (
    <Done g={g}>
      <Card className="a-pop grid justify-items-center gap-2 text-center">
        <p className="font-display text-2xl font-semibold">Las encontraron todas</p>
        <p className="text-soft">{total} diferencias en {mmss(Math.max(0, -left))}.</p>
      </Card>
    </Done>
  )

  return (
    <div className="grid gap-3">
      <Card className="flex items-center gap-3 py-3">
        <span className="flex-1 text-sm">Tu pareja ve <b>casi</b> esta misma escena. Descríbansela hasta dar con las {total} diferencias.</span>
        <span className="font-display text-lg font-bold tabular-nums">{halladas.length}/{total}</span>
      </Card>
      <div className="overflow-hidden rounded-3xl border border-line bg-[#171539] p-1">
        <svg viewBox="0 0 100 100" className="w-full" role="img" aria-label="Escena">
          {[25, 49, 73, 97].map((y) => <rect key={y} x={6} y={y} width={88} height={1.1} rx={0.5} fill="#2b2a5e" />)}
          {mias.map((p, i) => {
            const I = PIEZAS[p.i]
            const found = halladas.includes(i)
            return (
              <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.rot}) scale(${p.s / 24})`} onPointerDown={() => tocar(i)} className="cursor-pointer">
                <rect x={-14} y={-14} width={28} height={28} fill="transparent" />
                <g style={{ color: TONOS[p.c] }} className={cx(found && 'opacity-50', fallo === i && 'a-breathe')}>
                  <I size={24} x={-12} y={-12} color={TONOS[p.c]} />
                </g>
                {found && <circle r={15} fill="none" stroke="#8fe0bd" strokeWidth="2.5" />}
                {fallo === i && <circle r={15} fill="none" stroke="#ff9c9c" strokeWidth="2.5" />}
              </g>
            )
          })}
        </svg>
      </div>
      <p className="text-center text-sm text-soft">Toca donde creas que está la diferencia. Si fallas, no pasa nada: solo lo sabrás tú.</p>
    </div>
  )
}
