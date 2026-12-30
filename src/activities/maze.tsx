import { useEffect, useMemo, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, DoorOpen, Footprints } from 'lucide-react'
import { Btn, Card, IconBtn } from '../ui/kit'
import { Done } from './shared'
import { makeLevel, walkable, type Level } from '../content/maze'
import type { Game } from '../lib/room'
import { feel } from '../lib/feel'

const LUZ = '#ffe9a8', SOMBRA = '#b9a6ff'

/** Dos personajes, un laberinto y suelos que solo pisa uno de los dos. */
export function Maze({ g }: { g: Game }) {
  const lv: Level = useMemo(() => makeLevel(g.cfg.seed ?? 1, g.cfg.nivel ?? 1), [g.cfg.seed, g.cfg.nivel])
  const soyLuz = g.me === (g.cfg.luz ?? g.s.created_by)
  const quien = soyLuz ? 'luz' : 'sombra'
  const [mio, setMio] = useState<number | null>(null)
  const pasos: number = g.st.pasos ?? 0
  const posL: number = mio != null && soyLuz ? mio : (g.st.l ?? lv.luz)
  const posS: number = mio != null && !soyLuz ? mio : (g.st.s ?? lv.sombra)
  const yo = soyLuz ? posL : posS
  const otro = soyLuz ? posS : posL
  const ganado = posL === lv.salidaL && posS === lv.salidaS

  // Cuando el servidor confirma mi posición, suelto la copia local
  useEffect(() => { const srv = soyLuz ? g.st.l : g.st.s; if (mio != null && srv === mio) setMio(null) }, [g.st.l, g.st.s]) // eslint-disable-line
  useEffect(() => { if (ganado && g.s.status === 'active') { feel.win(); void g.finish(`${pasos} pasos (el mínimo eran ${lv.pasos})`) } }, [ganado]) // eslint-disable-line

  const abierta = (p: '1' | '2') => { const b = p === '1' ? 'b' : 'B'; return lv.tiles[posL] === b || lv.tiles[posS] === b }
  const mover = (d: number) => {
    if (ganado || g.s.status !== 'active') return
    const x = yo % lv.w
    if ((d === -1 && x === 0) || (d === 1 && x === lv.w - 1)) return
    const to = yo + d
    if (to < 0 || to >= lv.tiles.length) return
    if (!walkable(lv.tiles[to], quien, abierta('1'), abierta('2'))) return feel.fail()
    feel.tap()
    setMio(to)
    void g.set((st) => ({ ...st, [soyLuz ? 'l' : 's']: to, pasos: (st.pasos ?? 0) + 1 }))
  }

  if (g.s.status === 'done' || ganado) {
    const bien = pasos <= lv.pasos + 6
    return (
      <Done g={g}>
        <Card className="a-pop grid justify-items-center gap-2 text-center">
          <DoorOpen className="text-accent" size={28} />
          <p className="font-display text-2xl font-semibold">Los dos fuera</p>
          <p className="text-soft">{pasos} pasos. El camino más corto eran {lv.pasos}.</p>
          <p className="text-sm text-soft">{bien ? 'Casi perfecto.' : 'Dieron unas cuantas vueltas, pero salieron.'}</p>
        </Card>
      </Done>
    )
  }

  const o1 = abierta('1'), o2 = abierta('2')
  return (
    <div className="grid gap-3">
      <Card className="flex items-center gap-3 py-3">
        <span className="size-5 rounded-full" style={{ background: soyLuz ? LUZ : SOMBRA, boxShadow: `0 0 12px ${soyLuz ? LUZ : SOMBRA}` }} />
        <span className="flex-1 text-sm">Eres <b>{soyLuz ? 'Luz' : 'Sombra'}</b>. Solo tú pisas {soyLuz ? 'las baldosas claras' : 'las baldosas moradas'}.</span>
        <span className="flex items-center gap-1 text-sm text-soft"><Footprints size={15} />{pasos}</span>
      </Card>

      <div className="overflow-hidden rounded-3xl border border-line bg-[#15123a] p-2">
        <svg viewBox={`0 0 ${lv.w * 10} ${lv.h * 10}`} className="w-full" role="img" aria-label="Laberinto">
          {lv.tiles.map((t, i) => {
            const x = (i % lv.w) * 10, y = Math.floor(i / lv.w) * 10
            const fill = t === '#' ? '#241f52' : t === 'L' ? '#4a401c' : t === 'S' ? '#36275e' : t === 'b' || t === 'B' ? '#1d4a3a'
              : t === '1' ? (o1 ? '#1b1640' : '#6b3a52') : t === '2' ? (o2 ? '#1b1640' : '#3a5a6b') : '#1b1640'
            return <rect key={i} x={x + .3} y={y + .3} width={9.4} height={9.4} rx={t === '#' ? 1.5 : 2} fill={fill} />
          })}
          {lv.tiles.map((t, i) => {
            const x = (i % lv.w) * 10 + 5, y = Math.floor(i / lv.w) * 10 + 5
            if (t === 'b' || t === 'B') return <circle key={'k' + i} cx={x} cy={y} r={2.4} fill={t === 'b' ? '#8fe0bd' : '#7fd0e0'} />
            if (t === 'L') return <circle key={'k' + i} cx={x} cy={y} r={1.1} fill={LUZ} opacity=".5" />
            if (t === 'S') return <circle key={'k' + i} cx={x} cy={y} r={1.1} fill={SOMBRA} opacity=".5" />
            return null
          })}
          <rect x={(lv.salidaL % lv.w) * 10 + 1.6} y={Math.floor(lv.salidaL / lv.w) * 10 + 1.6} width={6.8} height={6.8} rx={1.6} fill="none" stroke={LUZ} strokeWidth="1" strokeDasharray="2 1.4" />
          <rect x={(lv.salidaS % lv.w) * 10 + 1.6} y={Math.floor(lv.salidaS / lv.w) * 10 + 1.6} width={6.8} height={6.8} rx={1.6} fill="none" stroke={SOMBRA} strokeWidth="1" strokeDasharray="2 1.4" />
          {[{ p: posL, c: LUZ }, { p: posS, c: SOMBRA }].map((m, k) => (
            <circle key={k} cx={(m.p % lv.w) * 10 + 5} cy={Math.floor(m.p / lv.w) * 10 + 5} r={3.4} fill={m.c}
              style={{ transition: 'cx .12s linear, cy .12s linear', filter: `drop-shadow(0 0 3px ${m.c})` }} />
          ))}
        </svg>
      </div>

      <p className="text-center text-sm text-soft">
        {lv.tiles[otro] === 'b' || lv.tiles[otro] === 'B' ? `${g.youName} está pisando un botón: tienes la puerta abierta.` : 'Los botones verdes abren puertas mientras alguien los pisa.'}
      </p>

      <div className="mx-auto grid w-44 grid-cols-3 gap-2">
        <span />
        <IconBtn label="Arriba" className="border border-line bg-card" onClick={() => mover(-lv.w)}><ChevronUp size={24} /></IconBtn>
        <span />
        <IconBtn label="Izquierda" className="border border-line bg-card" onClick={() => mover(-1)}><ChevronLeft size={24} /></IconBtn>
        <IconBtn label="Abajo" className="border border-line bg-card" onClick={() => mover(lv.w)}><ChevronDown size={24} /></IconBtn>
        <IconBtn label="Derecha" className="border border-line bg-card" onClick={() => mover(1)}><ChevronRight size={24} /></IconBtn>
      </div>
      <Btn look="plain" onClick={() => void g.set((st) => ({ ...st, l: lv.luz, s: lv.sombra, pasos: 0 }))}>Volver a empezar el nivel</Btn>
    </div>
  )
}
