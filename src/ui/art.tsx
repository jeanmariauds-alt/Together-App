import type { CSSProperties, ReactNode } from 'react'

/** Ilustraciones propias en SVG: pesan casi nada y siguen el tema elegido. */
const A = 'var(--one)', B = 'var(--two)', C = 'var(--accent)', K = 'var(--ink)'
const o = (v: number) => ({ opacity: v })

export type SceneId = 'romance' | 'juegos' | 'preguntas' | 'aventuras' | 'misterios' | 'retos' | 'creatividad' | 'sorpresa' | 'date'
const scenes: Record<SceneId, ReactNode> = {
  romance: <>
    <circle cx="118" cy="26" r="13" fill={K} style={o(.85)} /><circle cx="113" cy="23" r="12" fill="var(--deep)" />
    <path d="M0 78q40-14 80-4t80-6v32H0z" fill={A} style={o(.3)} /><path d="M58 78h44M62 78l-6 22M98 78l6 22" stroke={K} strokeWidth="3" strokeLinecap="round" />
    <path d="M70 58q5 0 5 7t-5 7q-5 0-5-7t5-7zM70 72v6M91 58q5 0 5 7t-5 7q-5 0-5-7t5-7zM91 72v6" fill={B} stroke={B} strokeWidth="2" /><path d="M80 78V66" stroke={K} strokeWidth="4" /><path d="M80 52q5 6 0 11q-5-5 0-11z" fill={C} className="a-drift" /></>,
  juegos: <>
    <g transform="rotate(-12 60 55)"><rect x="38" y="26" width="42" height="58" rx="8" fill={A} /><circle cx="59" cy="55" r="9" fill="var(--bg)" style={o(.55)} /></g>
    <g transform="rotate(10 100 55)"><rect x="80" y="24" width="42" height="58" rx="8" fill={B} /><path d="M101 66l-10-10a6 6 0 0 1 10-8a6 6 0 0 1 10 8z" fill="var(--bg)" style={o(.6)} /></g></>,
  preguntas: <>
    <path d="M24 26h62a12 12 0 0 1 12 12v18a12 12 0 0 1-12 12H48L34 80V68H24a12 12 0 0 1-12-12V38a12 12 0 0 1 12-12z" fill={A} style={o(.9)} />
    <path d="M136 42H90a12 12 0 0 0-12 12v14a12 12 0 0 0 12 12h30l12 11V80h4a12 12 0 0 0 12-12V54a12 12 0 0 0-12-12z" fill={B} />
    <path d="M98 61h32M98 69h18" stroke="var(--bg)" strokeWidth="4" strokeLinecap="round" /><path d="M30 42h38M30 51h24" stroke="var(--bg)" strokeWidth="4" strokeLinecap="round" /></>,
  aventuras: <>
    <path d="M0 84L42 34l26 32 20-22 72 48v8H0z" fill={A} style={o(.45)} /><path d="M20 100q30-30 58-22t30-22 30-24" fill="none" stroke={C} strokeWidth="3" strokeDasharray="2 8" strokeLinecap="round" />
    <path d="M138 32V8l16 7-16 7" fill={B} stroke={B} strokeWidth="2.5" strokeLinejoin="round" /><circle cx="24" cy="22" r="8" fill={K} style={o(.8)} /></>,
  misterios: <>
    <path d="M30 100V44l18-14 18 14v56zM84 100V34h40v66z" fill={A} style={o(.35)} /><path d="M92 44h9v11h-9zM107 62h9v11h-9zM42 56h11v13H42z" fill={C} />
    <circle cx="78" cy="56" r="21" fill="var(--bg)" stroke={B} strokeWidth="5" style={{ fillOpacity: .55 }} /><path d="M93 72l17 19" stroke={B} strokeWidth="8" strokeLinecap="round" /><path d="M78 44c-6 0-9 5-9 10v6M78 50c-3 0-4 2-4 5v9M78 57v10M87 60v-5c0-6-3-11-9-11" fill="none" stroke={K} strokeWidth="1.8" strokeLinecap="round" /></>,
  retos: <>
    <path d="M58 22h44v20a22 22 0 0 1-44 0z" fill={C} /><path d="M58 28H44q0 20 17 22M102 28h14q0 20-17 22" fill="none" stroke={C} strokeWidth="5" strokeLinecap="round" /><path d="M80 64v14M64 82h32" stroke={C} strokeWidth="7" strokeLinecap="round" />
    <circle cx="26" cy="34" r="7" fill={A} className="a-drift" /><circle cx="134" cy="66" r="7" fill={B} className="a-drift" style={{ animationDelay: '-3s' }} /><path d="M20 76l8 8M28 76l-8 8M132 22l8 8M140 22l-8 8" stroke={K} strokeWidth="2.5" strokeLinecap="round" style={o(.5)} /></>,
  creatividad: <>
    <path d="M18 74q24-44 46-14t40-14 38-18" fill="none" stroke={A} strokeWidth="8" strokeLinecap="round" /><path d="M18 88q30-20 56-8t66-22" fill="none" stroke={B} strokeWidth="8" strokeLinecap="round" />
    <g transform="rotate(38 128 34)"><rect x="121" y="0" width="14" height="38" rx="3" fill={C} /><path d="M121 38h14l-7 14z" fill={K} /></g></>,
  sorpresa: <>
    <rect x="50" y="48" width="60" height="42" rx="6" fill={A} /><rect x="44" y="38" width="72" height="15" rx="5" fill={B} /><path d="M80 38v52" stroke="var(--bg)" strokeWidth="7" style={o(.5)} /><path d="M80 38c-22-2-24-22-12-22s12 12 12 22c0-10 0-22 12-22s10 20-12 22z" fill="none" stroke={C} strokeWidth="5" strokeLinejoin="round" />
    <circle cx="28" cy="28" r="3" fill={K} /><circle cx="134" cy="24" r="3" fill={K} /><circle cx="140" cy="62" r="3" fill={C} /><circle cx="22" cy="66" r="3" fill={C} /></>,
  date: <>
    <circle cx="66" cy="50" r="26" fill={A} style={{ ...o(.85), mixBlendMode: 'screen' }} /><circle cx="94" cy="50" r="26" fill={B} style={{ ...o(.85), mixBlendMode: 'screen' }} /></>,
}
const stars = [[14, 14], [46, 9], [92, 13], [150, 40], [6, 52], [70, 20], [128, 90], [110, 6]]

export function Scene({ id, className, style }: { id: SceneId; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" className={className} style={style} aria-hidden>
      <rect width="160" height="100" fill="var(--deep)" />
      {stars.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 0.7 : 1.1} fill={K} opacity=".55" />)}
      {scenes[id]}
    </svg>
  )
}

/** Las dos luces: la distancia entre ambas depende de si están conectados. */
export function Lights({ a, b, className }: { a: boolean; b: boolean; className?: string }) {
  const near = a && b
  const xa = near ? 137 : 62, xb = near ? 183 : 258, ya = near ? 62 : 74, yb = near ? 62 : 46
  const t = { transition: 'all 1.4s cubic-bezier(.3,.8,.3,1)' }
  return (
    <svg viewBox="0 0 320 124" className={className} aria-hidden>
      <defs>
        <radialGradient id="ga"><stop stopColor={A} stopOpacity=".55" /><stop offset="1" stopColor={A} stopOpacity="0" /></radialGradient>
        <radialGradient id="gb"><stop stopColor={B} stopOpacity=".55" /><stop offset="1" stopColor={B} stopOpacity="0" /></radialGradient>
      </defs>
      {[[20, 18], [108, 12], [160, 28], [214, 14], [300, 24], [34, 108], [290, 100], [176, 112], [120, 100]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? 0.9 : 1.4} fill={K} opacity=".45" />)}
      <path d="M62 74Q160 128 258 46" fill="none" stroke={K} strokeWidth="1.3" strokeDasharray="1 7" strokeLinecap="round" style={{ ...t, opacity: near ? 0 : 0.55 }} />
      <g style={{ ...t, transform: `translate(${xa}px,${ya}px)`, opacity: a ? 1 : 0.35 }}><circle r="54" fill="url(#ga)" /><circle r="24" fill={A} style={{ mixBlendMode: 'screen' }} /></g>
      <g style={{ ...t, transform: `translate(${xb}px,${yb}px)`, opacity: b ? 1 : 0.35 }}><circle r="54" fill="url(#gb)" /><circle r="24" fill={B} style={{ mixBlendMode: near ? 'screen' : 'normal' }} /></g>
    </svg>
  )
}

/** Retrato paramétrico para sospechosos y personajes. */
export interface Face { skin: string; hair: string; style: 'corto' | 'largo' | 'moño' | 'calvo' | 'rizado'; extra?: 'lentes' | 'barba' | 'sombrero' | 'bigote' | 'aretes'; coat: string }
export function Portrait({ f, className }: { f: Face; className?: string }) {
  return (
    <svg viewBox="0 0 100 110" className={className} aria-hidden>
      <rect width="100" height="110" fill="#cfc7e6" /><path d="M0 0h100v64H0z" fill="#b7abd8" />
      {f.style === 'largo' && <path d="M24 48q0-32 26-32t26 32v40H24z" fill={f.hair} />}
      {f.style === 'moño' && <circle cx="50" cy="13" r="10" fill={f.hair} />}
      <path d="M12 110q2-30 28-33h20q26 3 28 33z" fill={f.coat} /><path d="M41 66h18v14q-9 9-18 0z" fill={f.skin} /><path d="M41 72q9 8 18 0v-6H41z" opacity=".18" />
      <ellipse cx="50" cy="48" rx="21" ry="25" fill={f.skin} />
      {f.style !== 'calvo' && <path d={f.style === 'rizado' ? 'M27 46q-6-10 3-15 0-11 11-10 8-8 17-1 11-2 12 9 9 6 3 17-3-8-10-11-14 4-25 0-8 3-11 11z' : 'M28 46q-3-27 22-27t22 27q-3-10-9-14-14 5-27 0-6 5-8 14z'} fill={f.hair} />}
      <path d="M38 43q4-3 8-1M54 42q4-2 8 1" stroke="#2a2140" strokeWidth="1.8" fill="none" strokeLinecap="round" /><circle cx="42" cy="49" r="2.1" fill="#2a2140" /><circle cx="58" cy="49" r="2.1" fill="#2a2140" />
      <path d="M50 50l-2 8h4" fill="none" stroke="#2a2140" strokeWidth="1.3" opacity=".5" /><path d="M43 64q7 3 14 0" stroke="#7a2f45" strokeWidth="2" fill="none" strokeLinecap="round" />
      {f.extra === 'lentes' && <g fill="none" stroke="#1d1733" strokeWidth="1.8"><circle cx="42" cy="49" r="6.5" /><circle cx="58" cy="49" r="6.5" /><path d="M48.5 49h3" /></g>}
      {f.extra === 'barba' && <path d="M29 52q1 24 21 24t21-24q-3 10-10 9-11-5-22 0-7 1-10-9zM44 64q6 3 12 0-6 5-12 0z" fill={f.hair} fillRule="evenodd" />}
      {f.extra === 'bigote' && <path d="M38 62q6-6 12-2 6-4 12 2-7 2-12 0-5 2-12 0z" fill={f.hair} />}
      {f.extra === 'aretes' && <g fill="#f4c763"><circle cx="29" cy="58" r="2.4" /><circle cx="71" cy="58" r="2.4" /></g>}
      {f.extra === 'sombrero' && <path d="M16 30h68q3 0 1 4H15q-2-4 1-4zM30 30q0-22 20-22t20 22z" fill="#2c2447" />}
    </svg>
  )
}
