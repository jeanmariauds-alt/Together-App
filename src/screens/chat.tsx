import { useEffect, useRef, useState } from 'react'
import { Send } from 'lucide-react'
import { Empty, IconBtn, Orb, cx } from '../ui/kit'
import { useRoom } from '../lib/room'
import type { Slot } from '../lib/types'

const REACTIONS = ['❤️', '😂', '🥺', '🔥', '😘', '👏']

export function Chat() {
  const r = useRoom()
  const [text, setText] = useState('')
  const [floats, setFloats] = useState<{ id: number; e: string; x: number }[]>([])
  const endRef = useRef<HTMLDivElement>(null)
  const seen = useRef(0)

  useEffect(() => {
    if (r.messages.length !== seen.current) { seen.current = r.messages.length; endRef.current?.scrollIntoView({ block: 'end' }) }
  }, [r.messages.length])

  useEffect(() => r.on('reaction', (p) => pop(String(p?.e ?? '❤️'))), [r]) // eslint-disable-line
  const pop = (e: string) => {
    const id = Date.now() + Math.random()
    setFloats((f) => [...f.slice(-10), { id, e, x: 10 + Math.random() * 70 }])
    setTimeout(() => setFloats((f) => f.filter((x) => x.id !== id)), 2700)
  }
  const send = async () => {
    const body = text.trim()
    if (!body) return
    setText('')
    await r.guard(r.sendMessage(body))
  }

  return (
    <div className="relative grid min-h-[70dvh] content-between gap-3">
      <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden" aria-hidden>
        {floats.map((f) => <span key={f.id} className="a-float absolute bottom-24 text-4xl" style={{ left: `${f.x}%` }}>{f.e}</span>)}
      </div>

      <div className="grid content-start gap-2">
        {!r.messages.length && <Empty icon={<Send />} title="Aquí hablan solo ustedes dos"><p>Los mensajes se guardan en la sala.</p></Empty>}
        {r.messages.map((m, i) => {
          const mine = m.slot === r.me.slot
          const first = i === 0 || r.messages[i - 1].slot !== m.slot
          return (
            <div key={m.id} className={cx('flex items-end gap-2', mine && 'flex-row-reverse')}>
              <span className={cx('w-7 shrink-0', !first && 'invisible')}>{!mine && <Orb slot={m.slot as Slot} name={r.names[m.slot as Slot]} size={28} />}</span>
              <p className={cx('max-w-[78%] whitespace-pre-wrap break-words rounded-3xl px-4 py-2.5', mine ? 'bg-accent text-on' : 'border border-line bg-card')}>{m.body}</p>
            </div>
          )
        })}
        <div ref={endRef} />
      </div>

      <div className="safe-b sticky bottom-0 grid gap-2 bg-bg/80 pt-2 glass">
        <div className="flex gap-1.5 overflow-x-auto no-bar">
          {REACTIONS.map((e) => (
            <button key={e} aria-label={`Enviar ${e}`} onClick={() => { pop(e); r.emit('reaction', { e }) }}
              className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-card text-xl transition active:scale-90">{e}</button>
          ))}
        </div>
        <div className="flex items-end gap-2">
          <textarea value={text} rows={1} maxLength={2000} onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !('ontouchstart' in window)) { e.preventDefault(); void send() } }}
            placeholder="Escribe algo bonito" aria-label="Mensaje"
            className="max-h-32 min-h-12 flex-1 resize-none rounded-3xl border border-line bg-card px-4 py-3 outline-none focus:border-accent" />
          <IconBtn label="Enviar" disabled={!text.trim()} onClick={send} className="bg-accent text-on"><Send size={20} /></IconBtn>
        </div>
      </div>
    </div>
  )
}
