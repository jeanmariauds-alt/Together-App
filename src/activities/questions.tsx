import { useState } from 'react'
import { Heart, X } from 'lucide-react'
import { Btn, Card, Choice, Orb } from '../ui/kit'
import { Answered, Done, Next, Options, Pair, Prompt, Score, Stage, Turn, Waiting, Reply, sortedOptions, useTally, useAwards , step } from './shared'
import type { Game } from '../lib/room'
import type { Slot } from '../lib/types'
import { sameAnswer } from '../lib/util'

/** Deck: una lista de frases sincronizada, con varias formas de responder. */
export function Deck({ g }: { g: Game }) {
  const items: string[] = g.cfg.items ?? []
  const mode: 'quien' | 'yonunca' | 'responder' | 'turnos' = g.cfg.mode
  const i: number = g.st.i ?? 0
  const k = `r${i}`
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const last = i >= items.length - 1
  const advance = () => (last ? g.finish(`${items.length} rondas jugadas`) : step(g, i))

  if (g.s.status === 'done') return <Done g={g}><Card><p className="text-soft">Terminaron esta ronda. Pueden empezar otra cuando quieran.</p></Card></Done>
  if (!items.length) return <Card><p className="text-soft">No quedan preguntas en esta categoría.</p></Card>

  const send = async (v: unknown) => { setSending(true); await g.submit(k, v); setSending(false); setText('') }

  return (
    <Stage step={i} of={items.length}>
      <Prompt>{items[i]}</Prompt>

      {mode === 'quien' && (() => {
        const mine = g.move(k)[g.me] as Slot | undefined
        return (
          <>
            {!g.both(k) ? (
              <div className="grid gap-2">
                <p className="text-soft">¿Quién de los dos?</p>
                {[g.me, g.you].map((s) => (
                  <Choice key={s} on={mine === s} disabled={mine !== undefined} onClick={() => send(s)}>
                    <span className="flex items-center gap-3"><Orb slot={s} name={g.names[s]} size={28} />{s === g.me ? 'Yo' : g.names[s]}</span>
                  </Choice>
                ))}
                {mine !== undefined && <Waiting g={g} />}
              </div>
            ) : (
              <Card className="a-flip grid justify-items-center gap-2 text-center">
                <p className="font-display text-2xl font-semibold">{g.move(k)[1] === g.move(k)[2] ? '¡Coinciden!' : 'No coinciden'}</p>
                <p className="text-soft">{g.move(k)[1] === g.move(k)[2] ? `Los dos dijeron ${g.names[g.move(k)[g.me] as Slot]}.` : `Tú dijiste ${g.names[g.move(k)[g.me] as Slot]} y ${g.youName} dijo ${g.names[g.move(k)[g.you] as Slot]}.`}</p>
              </Card>
            )}
            <Answered g={g} k={k} />
            {g.both(k) && <Next onNext={advance} last={last} />}
          </>
        )
      })()}

      {mode === 'yonunca' && (
        <>
          {!g.both(k) ? (
            <div className="grid gap-2">
              {g.move(k)[g.me] === undefined ? (
                <><Choice onClick={() => send(true)}><span className="flex items-center gap-3"><Heart size={18} className="text-two" /> Yo sí lo hice</span></Choice>
                <Choice onClick={() => send(false)}><span className="flex items-center gap-3"><X size={18} className="text-soft" /> Nunca nunca</span></Choice></>
              ) : <Waiting g={g} />}
            </div>
          ) : (
            <Card className="a-flip grid gap-2">
              {[g.me, g.you].map((s) => <p key={s} className="flex items-center gap-2"><Orb slot={s} name={g.names[s]} size={26} /><b>{s === g.me ? 'Tú' : g.names[s]}:</b> {g.move(k)[s] ? 'sí lo hice' : 'nunca'}</p>)}
            </Card>
          )}
          <Answered g={g} k={k} />
          {g.both(k) && <Next onNext={advance} last={last} />}
        </>
      )}

      {mode === 'responder' && (
        <>
          {g.move(k)[g.me] === undefined ? (
            <Reply value={text} onChange={setText} busy={sending} onSend={() => send(text.trim())} placeholder="Tu respuesta. Se revela cuando los dos hayan escrito." />
          ) : g.both(k) ? <Pair g={g} k={k} /> : <Waiting g={g} />}
          <Answered g={g} k={k} />
          {g.both(k) && <Next onNext={advance} last={last} />}
        </>
      )}

      {mode === 'turnos' && (() => {
        const turn: Slot = (i % 2 === 0 ? g.s.created_by : (g.s.created_by === 1 ? 2 : 1)) as Slot
        const done = g.move(k)[turn] !== undefined || g.move(k)[g.me] !== undefined
        return (
          <>
            <Turn g={g} slot={turn} verb="responde" />
            {turn === g.me && !done ? <Reply value={text} onChange={setText} busy={sending} onSend={() => send(text.trim())} placeholder="Cuéntalo aquí (o dilo en la llamada y escribe “hecho”)." label="Listo" />
              : done ? <Pair g={g} k={k} /> : <Waiting g={g} text="Le toca a" />}
            {done && <Next onNext={advance} last={last} />}
          </>
        )
      })()}
    </Stage>
  )
}

/** Verdad o reto: elige quien tiene el turno. */
export function TruthDare({ g }: { g: Game }) {
  const i: number = g.st.i ?? 0
  const picks: Record<string, { type: 'verdad' | 'reto'; text: string }> = g.st.picks ?? {}
  const turn: Slot = (i % 2 === 0 ? g.s.created_by : (g.s.created_by === 1 ? 2 : 1)) as Slot
  const total: number = g.cfg.rounds ?? 10
  const pick = picks[String(i)]
  const last = i >= total - 1
  if (g.s.status === 'done') return <Done g={g}><Card><p className="text-soft">Fin del juego. ¿Otra ronda?</p></Card></Done>
  return (
    <Stage step={i} of={total}>
      <Turn g={g} slot={turn} verb="elige" />
      {!pick ? (
        turn === g.me ? (
          <div className="grid gap-2">
            {(['verdad', 'reto'] as const).map((t) => (
              <Choice key={t} onClick={() => g.set((st) => ({ ...st, picks: { ...(st.picks ?? {}), [String(i)]: { type: t, text: (t === 'verdad' ? g.cfg.truths : g.cfg.dares)[i % (t === 'verdad' ? g.cfg.truths : g.cfg.dares).length] } } }))}>
                <span className="font-display text-xl font-semibold capitalize">{t}</span>
              </Choice>
            ))}
          </div>
        ) : <Waiting g={g} text="Eligiendo:" />
      ) : (
        <>
          <p className="text-sm font-semibold capitalize text-accent">{pick.type}</p>
          <Prompt>{pick.text}</Prompt>
          <Btn wide onClick={() => (last ? g.finish(`${total} rondas de verdad o reto`) : step(g, i))}>
            {last ? 'Terminar' : 'Hecho, siguiente'}
          </Btn>
        </>
      )}
    </Stage>
  )
}

/** Adivina mi respuesta: uno escribe la verdad, el otro intenta acertarla. */
export function GuessMine({ g }: { g: Game }) {
  const items: string[] = g.cfg.items ?? []
  const i: number = g.st.i ?? 0
  const owner: Slot = (i % 2 === 0 ? g.s.created_by : (g.s.created_by === 1 ? 2 : 1)) as Slot
  const kA = `${i}:a`, kG = `${i}:g`
  const [text, setText] = useState('')
  const ready = g.moved(kA, owner) && g.moved(kG, owner === 1 ? 2 : 1)
  const hit = (a?: string, b?: string) => !!a && !!b && sameAnswer(b, a)
  const rondaDe = (n: number) => {
    const o: Slot = (n % 2 === 0 ? g.s.created_by : (g.s.created_by === 1 ? 2 : 1)) as Slot
    return { o, guesser: (o === 1 ? 2 : 1) as Slot }
  }
  const tally = useTally(g, items.length, (n) => {
    const { o, guesser } = rondaDe(n)
    return g.move(`${n}:a`)[o] !== undefined && g.move(`${n}:g`)[guesser] !== undefined
  }, (n) => {
    const { o, guesser } = rondaDe(n)
    return hit(g.move(`${n}:a`)[o] as string, g.move(`${n}:g`)[guesser] as string) ? { [guesser]: 1 } : {}
  })
  useAwards(g, items.length, (n) => {
    const { o, guesser } = rondaDe(n)
    return g.move(`${n}:a`)[o] !== undefined && g.move(`${n}:g`)[guesser] !== undefined
  }, (n) => {
    const { o, guesser } = rondaDe(n)
    return hit(g.move(`${n}:a`)[o] as string, g.move(`${n}:g`)[guesser] as string) ? { [guesser]: 1 } : {}
  }, (n) => `${n}:a`)
  const last = i >= items.length - 1
  if (g.s.status === 'done') return <Done g={g}><Score g={g} points={tally} title="Cuánto nos conocemos" /></Done>
  const mineA = g.move(kA)[g.me], mineG = g.move(kG)[g.me]
  return (
    <Stage step={i} of={items.length} hint={owner === g.me ? 'Escribe tu respuesta real. Tu pareja intentará adivinarla.' : `Adivina qué respondió ${g.youName}.`}>
      <Prompt>{items[i]}</Prompt>
      {!ready ? (
        owner === g.me ? (
          mineA === undefined ? <Reply value={text} onChange={setText} onSend={() => { void g.submit(kA, text.trim()); setText('') }} placeholder="Tu respuesta verdadera" rows={2} /> : <Waiting g={g} text="Adivinando:" />
        ) : mineG === undefined ? <Reply value={text} onChange={setText} onSend={() => { void g.submit(kG, text.trim()); setText('') }} placeholder="Tu intento" rows={2} label="Adivinar" /> : <Waiting g={g} />
      ) : (() => {
        const guesser: Slot = owner === 1 ? 2 : 1
        const ok = hit(g.move(kA)[owner], g.move(kG)[guesser])
        return (
          <Card className="a-flip grid gap-2">
            <p className="font-display text-xl font-semibold">{ok ? '¡Acertó!' : 'No era eso'}</p>
            <p><b>{owner === g.me ? 'Tu respuesta' : `Respuesta de ${g.names[owner]}`}:</b> {String(g.move(kA)[owner])}</p>
            <p className="text-soft"><b>Intento:</b> {String(g.move(kG)[guesser])}</p>
          </Card>
        )
      })()}
      {ready && <Next onNext={() => (last ? g.finish('Adivina mi respuesta') : step(g, i))} last={last} />}
      <Answered g={g} k={owner === g.me ? kA : kG} kYou={owner === g.me ? kG : kA} />
    </Stage>
  )
}

/** ¿Qué tanto nos conocemos?: una responde por sí misma y la otra adivina. */
export function KnowQuiz({ g }: { g: Game }) {
  const qs: { q: string; o: string[]; c: string }[] = g.cfg.items ?? []
  const i: number = g.st.i ?? 0
  const about: Slot = (i % 2 === 0 ? g.s.created_by : (g.s.created_by === 1 ? 2 : 1)) as Slot
  const guesser: Slot = about === 1 ? 2 : 1
  const kA = `${i}:a`, kG = `${i}:g`
  const opts = sortedOptions(qs[i] ?? { o: [] }, (g.cfg.seed ?? 1) + i).map((x) => x.t)
  const ready = g.moved(kA, about) && g.moved(kG, guesser)
  const quienes = (n: number) => {
    const a: Slot = (n % 2 === 0 ? g.s.created_by : (g.s.created_by === 1 ? 2 : 1)) as Slot
    return { a, gu: (a === 1 ? 2 : 1) as Slot }
  }
  const tally = useTally(g, qs.length, (n) => {
    const { a, gu } = quienes(n)
    return g.move(`${n}:a`)[a] !== undefined && g.move(`${n}:g`)[gu] !== undefined
  }, (n) => {
    const { a, gu } = quienes(n)
    return g.move(`${n}:a`)[a] === g.move(`${n}:g`)[gu] ? { [gu]: 1 } : {}
  })
  useAwards(g, qs.length, (n) => {
    const { a, gu } = quienes(n)
    return g.move(`${n}:a`)[a] !== undefined && g.move(`${n}:g`)[gu] !== undefined
  }, (n) => {
    const { a, gu } = quienes(n)
    return g.move(`${n}:a`)[a] === g.move(`${n}:g`)[gu] ? { [gu]: 1 } : {}
  }, (n) => `${n}:a`)
  const last = i >= qs.length - 1
  if (g.s.status === 'done') return <Done g={g}><Score g={g} points={tally} title="Cuánto nos conocemos" /></Done>
  if (!qs[i]) return null
  const title = qs[i].q.replace('{n}', about === g.me ? 'ti' : g.names[about])
  return (
    <Stage step={i} of={qs.length} hint={about === g.me ? 'Responde por ti.' : `Adivina la respuesta de ${g.names[about]}.`}>
      <p className="text-sm font-semibold text-accent">{qs[i].c}</p>
      <Prompt small>{title}</Prompt>
      <Options options={opts} choice={g.move(about === g.me ? kA : kG)[g.me] as string | undefined}
        answer={ready ? (g.move(kA)[about] as string) : undefined}
        onPick={(v) => g.submit(about === g.me ? kA : kG, v)} />
      {ready && (() => {
        const ok = g.move(kA)[about] === g.move(kG)[guesser]
        return <Card className="a-flip"><p className="font-semibold">{ok ? (guesser === g.me ? '¡Acertaste!' : `${g.youName} te conoce bien.`) : 'Fallo'}</p>
          <p className="text-soft">{guesser === g.me ? 'Tu intento' : `Intento de ${g.youName}`}: {String(g.move(kG)[guesser])}</p></Card>
      })()}
      <Answered g={g} k={about === g.me ? kA : kG} kYou={about === g.me ? kG : kA} />
      {ready && <Next onNext={() => (last ? g.finish(`Aciertos: ${tally[1]} y ${tally[2]}`) : step(g, i))} last={last} />}
    </Stage>
  )
}

/** Dos verdades y una mentira. */
export function TwoTruths({ g }: { g: Game }) {
  const round: number = g.st.round ?? 0 // 0: escribe quien creó, 1: el otro
  const writer: Slot = (round === 0 ? g.s.created_by : (g.s.created_by === 1 ? 2 : 1)) as Slot
  const guesser: Slot = writer === 1 ? 2 : 1
  const kW = `*w${round}`, kG = `*p${round}`
  const [a, setA] = useState(['', '', ''])
  const [lie, setLie] = useState<number | null>(null)
  const mine = g.move(kW)[writer] as { items: string[]; lie: number } | undefined
  const guessed = g.move(kG)[guesser] as number | undefined
  const deRonda = (n: number) => {
    const w: Slot = (n === 0 ? g.s.created_by : (g.s.created_by === 1 ? 2 : 1)) as Slot
    return { w, gu: (w === 1 ? 2 : 1) as Slot }
  }
  const score = useTally(g, 2, (n) => {
    const { w, gu } = deRonda(n)
    return g.move(`*w${n}`)[w] !== undefined && g.move(`*p${n}`)[gu] !== undefined
  }, (n) => {
    const { w, gu } = deRonda(n)
    const m = g.move(`*w${n}`)[w] as { lie: number } | undefined
    return m && g.move(`*p${n}`)[gu] === m.lie ? { [gu]: 1 } : {}
  })
  if (g.s.status === 'done') return <Done g={g}><Score g={g} points={score} title="Detector de mentiras" /></Done>
  const next = () => (round === 1 ? g.finish('Dos verdades y una mentira') : g.set((st) => (st.round ? st : { ...st, round: 1 })))
  return (
    <Stage step={round} of={2} hint={writer === g.me ? 'Escribe dos verdades y una mentira, en el orden que quieras.' : `${g.youName} escribió tres frases. Una es mentira.`}>
      {!mine ? (
        writer === g.me ? (
          <div className="grid gap-3">
            {a.map((v, n) => (
              <div key={n} className="grid gap-1.5">
                <textarea rows={2} value={v} maxLength={200} onChange={(e) => setA((x) => x.map((y, m) => (m === n ? e.target.value : y)))}
                  placeholder={`Frase ${n + 1}`} className="w-full resize-none rounded-2xl border border-line bg-card px-4 py-3 outline-none focus:border-accent" />
                <Choice on={lie === n} onClick={() => setLie(n)}><span className="text-sm">Esta es la mentira</span></Choice>
              </div>
            ))}
            <Btn wide disabled={lie === null || a.some((x) => !x.trim())} onClick={() => g.submit(kW, { items: a.map((x) => x.trim()), lie })}>Enviar las tres</Btn>
          </div>
        ) : <Waiting g={g} text="Escribiendo:" />
      ) : (
        <div className="grid gap-2">
          {mine.items.map((t, n) => (
            <Choice key={n} disabled={guesser !== g.me || guessed !== undefined} on={guessed === n}
              tone={guessed === undefined ? undefined : n === mine.lie ? 'bad' : 'good'} onClick={() => g.submit(kG, n)}>
              <span className="flex items-start gap-3"><span className="font-display font-bold text-accent">{n + 1}</span><span>{t}</span></span>
            </Choice>
          ))}
          {guessed !== undefined ? (() => {
            if (guessed === mine.lie) g.award(kG, guesser, 1)
            return <><Card className="a-flip"><p className="font-semibold">{guessed === mine.lie ? 'Mentira descubierta' : 'Se tragó la mentira'}</p>
              <p className="text-soft">La mentira era la número {mine.lie + 1}.</p></Card><Next onNext={next} last={round === 1} /></>
          })() : guesser === g.me ? <p className="text-center text-soft">Elige la frase falsa.</p> : <Waiting g={g} text="Adivinando:" />}
        </div>
      )}
    </Stage>
  )
}

/** Elegir entre dos opciones. */
export function EitherOr({ g }: { g: Game }) {
  const pairs: [string, string][] = g.cfg.items ?? []
  const i: number = g.st.i ?? 0
  const k = `r${i}`
  const both = g.both(k)
  const matches = useTally(g, pairs.length, (n) => g.both(`r${n}`), (n) => (g.move(`r${n}`)[1] === g.move(`r${n}`)[2] ? { 1: 1, 2: 1 } : {}))
  const last = i >= pairs.length - 1
  if (g.s.status === 'done') return <Done g={g}><Card className="grid justify-items-center gap-2 text-center"><Heart className="text-two" /><p className="font-display text-2xl font-semibold">Coincidieron en {matches[1]} de {pairs.length}</p><p className="text-soft">{matches[1] > pairs.length / 2 ? 'Dan un poco de miedo.' : 'Les queda mucho por descubrirse.'}</p></Card></Done>
  const mine = g.move(k)[g.me] as number | undefined
  return (
    <Stage step={i} of={pairs.length} hint="Elige sin pensarlo mucho.">
      <div className="grid gap-3">
        {pairs[i].map((t, n) => (
          <Choice key={n} disabled={mine !== undefined} on={mine === n} tone={both && g.move(k)[1] === n && g.move(k)[2] === n ? 'good' : undefined} onClick={() => g.submit(k, n)}>
            <span className="font-display text-lg font-semibold">{t}</span>
          </Choice>
        ))}
      </div>
      {both ? (
        <Card className="a-flip text-center"><p className="font-semibold">{g.move(k)[1] === g.move(k)[2] ? '¡Lo mismo!' : 'Cada uno por su lado'}</p>
          {g.move(k)[1] !== g.move(k)[2] && <p className="text-soft">{g.youName} eligió “{pairs[i][g.move(k)[g.you] as number]}”.</p>}</Card>
      ) : mine !== undefined ? <Waiting g={g} /> : null}
      <Answered g={g} k={k} />
      {both && <Next onNext={() => (last ? g.finish(`Coincidieron en ${matches[1]} de ${pairs.length}`) : step(g, i))} last={last} />}
    </Stage>
  )
}
