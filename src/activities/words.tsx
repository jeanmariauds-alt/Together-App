import { useEffect, useMemo, useRef, useState } from 'react'
import { Btn, Card, useTick } from '../ui/kit'
import { useRoom } from '../lib/room'
import type { Game } from '../lib/room'
import type { Slot } from '../lib/types'
import { Done, Score, Waiting } from './shared'
import { feel } from '../lib/feel'
import { hacerSopa, posibles, type Sopa } from '../content/palabras'

/** Sopa de letras a contrarreloj: los dos buscan en la misma rejilla a la vez. */
export function SopaLetras({ g }: { g: Game }) {
  const r = useRoom()
  const sopa: Sopa = useMemo(() => hacerSopa(Number(g.cfg.seed) || 1), [g.cfg.seed])
  const ancho = sopa.filas[0].length
  const letras = sopa.filas.join('')
  const halladas: Record<string, Slot> = g.st.halladas ?? {}
  const finAt: number | undefined = g.st.endsAt
  const [sel, setSel] = useState<number[]>([])
  const arrastrando = useRef(false)
  useTick(500, !!finAt && g.s.status === 'active')

  useEffect(() => {
    if (!finAt && g.s.status === 'active') void g.set((x) => (x.endsAt ? x : { ...x, endsAt: r.now() + 180_000 }))
  }, [!!finAt]) // eslint-disable-line

  const quedan = Math.max(0, Math.ceil(((finAt ?? 0) - r.now()) / 1000))
  const todas = sopa.palabras.length
  const hechas = Object.keys(halladas).length

  useEffect(() => {
    if (!finAt || g.s.status !== 'active') return
    if (quedan <= 0 || hechas >= todas) cerrar()
  }) // eslint-disable-line

  function cerrar() {
    const p: Record<Slot, number> = { 1: 0, 2: 0 }
    for (const s of Object.values(halladas)) p[s]++
    const gana: Slot | null = p[1] === p[2] ? null : p[1] > p[2] ? 1 : 2
    if (gana) g.award('sopa', gana, 2)
    void g.finish(`${p[1]} a ${p[2]} palabras`)
  }

  /** De la primera celda a la actual, si van en línea recta. */
  function linea(a: number, b: number): number[] {
    const ax = a % ancho, ay = Math.floor(a / ancho)
    const bx = b % ancho, by = Math.floor(b / ancho)
    const dx = Math.sign(bx - ax), dy = Math.sign(by - ay)
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay))
    if (n > 0 && Math.abs(bx - ax) !== 0 && Math.abs(by - ay) !== 0 && Math.abs(bx - ax) !== Math.abs(by - ay)) return [a]
    const out: number[] = []
    for (let k = 0; k <= n; k++) out.push((ay + dy * k) * ancho + (ax + dx * k))
    return out
  }

  function soltar(celdas: number[]) {
    const texto = celdas.map((i) => letras[i]).join('')
    const alReves = [...texto].reverse().join('')
    const encaje = sopa.palabras.find((w) => (w.p === texto || w.p === alReves) && !halladas[w.p])
    if (encaje) {
      feel.ok()
      void g.set((x) => ({ ...x, halladas: { ...(x.halladas ?? {}), [encaje.p]: g.me } }))
    } else if (celdas.length > 2) feel.fail()
    setSel([])
  }

  if (g.s.status === 'done') {
    const p: Record<Slot, number> = { 1: 0, 2: 0 }
    for (const s of Object.values(halladas)) p[s]++
    return <Done g={g}><Score g={g} points={p} title="Sopa de letras" /></Done>
  }

  const celdasHalladas = new Map<number, Slot>()
  for (const w of sopa.palabras) { const s = halladas[w.p]; if (s) for (const i of w.celdas) celdasHalladas.set(i, s) }

  return (
    <div className="grid gap-3">
      <Card className="flex items-center justify-between py-2.5 text-sm">
        <span className="font-medium">{sopa.tema}</span>
        <span className={quedan <= 20 ? 'font-semibold text-bad' : 'text-soft'}>
          {String(Math.floor(quedan / 60)).padStart(2, '0')}:{String(quedan % 60).padStart(2, '0')}
        </span>
        <span className="text-soft">{hechas}/{todas}</span>
      </Card>

      <div
        className="mx-auto grid w-full max-w-[26rem] touch-none select-none gap-0.5"
        style={{ gridTemplateColumns: `repeat(${ancho}, minmax(0, 1fr))` }}
        onPointerDown={(e) => {
          const i = Number((e.target as HTMLElement).dataset.i)
          if (Number.isNaN(i)) return
          e.currentTarget.setPointerCapture(e.pointerId)
          arrastrando.current = true
          setSel([i])
        }}
        onPointerMove={(e) => {
          if (!arrastrando.current || !sel.length) return
          const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null
          const i = Number(el?.dataset?.i)
          if (Number.isNaN(i)) return
          setSel(linea(sel[0], i))
        }}
        onPointerUp={() => { arrastrando.current = false; soltar(sel) }}
        onPointerCancel={() => { arrastrando.current = false; setSel([]) }}
      >
        {[...letras].map((c, i) => {
          const de = celdasHalladas.get(i)
          const activa = sel.includes(i)
          return (
            <div key={i} data-i={i}
              className={'grid aspect-square place-items-center rounded-md text-[min(3.4vw,0.95rem)] font-semibold transition-colors '
                + (activa ? 'bg-accent text-on'
                  : de === g.me ? 'bg-good/35'
                  : de ? 'bg-accent/30'
                  : 'bg-card')}>
              {c}
            </div>
          )
        })}
      </div>

      <div className="flex flex-wrap justify-center gap-1.5">
        {sopa.palabras.map((w) => {
          const de = halladas[w.p]
          return (
            <span key={w.p} className={'rounded-full px-2.5 py-1 text-xs ' + (de ? 'bg-card text-soft line-through' : 'bg-card font-medium')}>
              {w.p}
            </span>
          )
        })}
      </div>
      <p className="text-center text-xs text-soft">Arrastra sobre las letras. Vale en cualquier dirección.</p>
    </div>
  )
}

/** Anagramas: cada uno busca por su cuenta y al final se comparan. */
export function Anagramas({ g }: { g: Game }) {
  const r = useRoom()
  const madre: string = g.cfg.madre ?? 'blocares'
  const total = useMemo(() => posibles(madre), [madre])
  const letras: string[] = g.cfg.letras ?? [...madre]
  const ronda = 0
  const clave = `${ronda}:p`
  const mias = g.move(clave)[g.me] as string[] | undefined
  const suyas = g.move(clave)[g.you] as string[] | undefined

  const [encontradas, setEncontradas] = useState<string[]>([])
  const [usadas, setUsadas] = useState<number[]>([])
  const finAt: number | undefined = g.st.endsAt
  useTick(500, !!finAt && !mias)

  useEffect(() => {
    if (!finAt && g.s.status === 'active') void g.set((x) => (x.endsAt ? x : { ...x, endsAt: r.now() + 120_000 }))
  }, [!!finAt]) // eslint-disable-line

  const quedan = Math.max(0, Math.ceil(((finAt ?? 0) - r.now()) / 1000))
  useEffect(() => { if (finAt && quedan <= 0 && !mias) void g.submit(clave, encontradas) }) // eslint-disable-line

  const palabra = usadas.map((i) => letras[i]).join('')
  const enviar = () => {
    const p = palabra.toLowerCase()
    if (p.length >= 3 && total.includes(p) && !encontradas.includes(p)) {
      setEncontradas((l) => [...l, p]); feel.ok()
    } else feel.fail()
    setUsadas([])
  }

  if (g.s.status === 'done' || (mias && suyas)) {
    const solo1 = (a: string[], b: string[]) => a.filter((x) => !b.includes(x))
    const m = mias ?? [], s = suyas ?? []
    const puntos: Record<Slot, number> = { 1: 0, 2: 0 }
    const unicas: Record<Slot, string[]> = { 1: [], 2: [] }
    const mio = g.me, tuyo = g.you
    unicas[mio] = solo1(m, s); unicas[tuyo] = solo1(s, m)
    for (const sl of [1, 2] as Slot[]) puntos[sl] = unicas[sl].reduce((a, w) => a + w.length, 0)
    if (g.s.status === 'active') {
      const gana: Slot | null = puntos[1] === puntos[2] ? null : puntos[1] > puntos[2] ? 1 : 2
      if (gana) g.award('anagramas', gana, 2)
      void g.finish(`${puntos[1]} a ${puntos[2]}`)
    }
    const comunes = m.filter((x) => s.includes(x))
    return (
      <Done g={g}>
        <Score g={g} points={puntos} title="Anagramas" />
        <Card className="grid gap-2 text-sm">
          <p className="font-semibold">Solo tú: {unicas[mio].length ? unicas[mio].join(', ') : '—'}</p>
          <p className="text-soft">Solo {g.youName}: {unicas[tuyo].length ? unicas[tuyo].join(', ') : '—'}</p>
          <p className="text-soft">Las dos: {comunes.length ? comunes.join(', ') : '—'}</p>
          <p className="text-xs text-soft">Había {total.length} posibles. Las repetidas no puntúan.</p>
        </Card>
      </Done>
    )
  }

  if (mias) return <Waiting g={g} text="Esperando a" />

  return (
    <div className="grid gap-3">
      <Card className="flex items-center justify-between py-2.5 text-sm">
        <span className="text-soft">{encontradas.length} palabras</span>
        <span className={quedan <= 15 ? 'font-semibold text-bad' : 'text-soft'}>
          {String(Math.floor(quedan / 60)).padStart(2, '0')}:{String(quedan % 60).padStart(2, '0')}
        </span>
        <span className="text-soft">{total.length} posibles</span>
      </Card>

      <p className="min-h-10 text-center font-display text-3xl font-bold uppercase tracking-[.2em]">{palabra || '·'}</p>

      <div className="flex flex-wrap justify-center gap-2">
        {letras.map((c, i) => (
          <button key={i} disabled={usadas.includes(i)}
            onClick={() => { feel.tap(); setUsadas((u) => [...u, i]) }}
            className={'grid size-12 place-items-center rounded-xl text-xl font-bold uppercase transition '
              + (usadas.includes(i) ? 'bg-card text-soft opacity-40' : 'bg-raise active:scale-95')}>
            {c}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <Btn look="soft" onClick={() => setUsadas((u) => u.slice(0, -1))}>Borrar</Btn>
        <Btn wide onClick={enviar} disabled={palabra.length < 3}>Enviar</Btn>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {encontradas.map((w) => <span key={w} className="rounded-full bg-good/25 px-2.5 py-1 text-xs">{w}</span>)}
      </div>
      <p className="text-center text-xs text-soft">Lo que encuentres no lo ve {g.youName} hasta el final. Las que coincidan no puntúan.</p>
    </div>
  )
}
