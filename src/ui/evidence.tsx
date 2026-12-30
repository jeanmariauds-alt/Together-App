/** "Fotografías" de evidencia: escenas ilustradas con marcador forense. */
const P = '#efe7d6', D = '#241c38', R = '#b4405c', G = '#e0b458', S = '#9fb0c9', W = '#6d4b3a', T = '#4f8b86'
export type Pic = 'reloj' | 'carta' | 'copa' | 'llave' | 'huella' | 'libro' | 'telefono' | 'guante' | 'frasco' | 'foto' | 'cuadro' | 'cuerda' | 'recibo' | 'mapa' | 'vela' | 'joya' | 'puerta' | 'planta' | 'camara' | 'ticket' | 'cuchillo' | 'linterna' | 'tela' | 'panel'
const art: Record<Pic, React.ReactNode> = {
  reloj: <><circle cx="80" cy="54" r="27" fill={P} stroke={G} strokeWidth="6" /><path d="M80 38v16l12 7" stroke={D} strokeWidth="3.5" fill="none" strokeLinecap="round" /><path d="M66 42l10 8-6 9 14 13" stroke={S} strokeWidth="1.6" fill="none" /></>,
  carta: <><path d="M46 30h68v50H46z" fill={P} transform="rotate(-6 80 55)" /><path d="M56 42h44M56 51h48M57 60h30" stroke={D} strokeWidth="2.6" opacity=".6" transform="rotate(-6 80 55)" /><circle cx="102" cy="72" r="8" fill={R} /></>,
  copa: <><path d="M62 26h34q2 26-17 28Q60 52 62 26z" fill={S} opacity=".75" /><path d="M64 38h30q-2 14-15 15-13-1-15-15z" fill={R} /><path d="M79 54v24M66 80h26" stroke={S} strokeWidth="4" strokeLinecap="round" /><ellipse cx="116" cy="82" rx="14" ry="4" fill={R} opacity=".7" /></>,
  llave: <g transform="rotate(-24 80 54)"><circle cx="54" cy="54" r="14" fill="none" stroke={G} strokeWidth="7" /><path d="M68 54h44M100 54v13M110 54v10" stroke={G} strokeWidth="7" strokeLinecap="round" /></g>,
  huella: <g fill={W} transform="rotate(18 80 54)"><path d="M66 26q14-6 16 12t-4 26q-12 4-14-10t2-28z" /><path d="M66 70q8-3 12 0 1 12-6 13-8-1-6-13z" /></g>,
  libro: <><path d="M80 36q-18-10-38-4v44q20-6 38 4 18-10 38-4V32q-20-6-38 4z" fill={P} /><path d="M80 36v44M52 44q10-2 20 2M52 54q10-2 20 2M90 46q10-4 20-2" stroke={D} strokeWidth="2" fill="none" opacity=".6" /><path d="M90 62q10-4 20-2" stroke={R} strokeWidth="4" /></>,
  telefono: <g transform="rotate(8 80 54)"><rect x="60" y="20" width="40" height="70" rx="7" fill={D} /><rect x="64" y="26" width="32" height="56" rx="3" fill={T} /><path d="M68 36h18M68 45h22M74 58h18M80 67h12" stroke={P} strokeWidth="4" strokeLinecap="round" /></g>,
  guante: <path d="M60 86V56l-9-12q-3-6 3-7l10 9V26q0-5 4-5t4 5v14-20q0-4 4-4t4 4v20-17q0-4 4-4t4 4v20-11q0-4 4-4t4 4v28q0 14-8 26z" fill={W} stroke={D} strokeWidth="1.5" />,
  frasco: <><rect x="70" y="22" width="20" height="11" rx="2" fill={D} /><path d="M66 34h28v8q8 4 8 12v28H58V54q0-8 8-12z" fill={T} /><rect x="62" y="56" width="36" height="16" fill={P} /><path d="M74 60l12 8M86 60l-12 8" stroke={R} strokeWidth="2.6" /></>,
  foto: <g transform="rotate(5 80 54)"><rect x="48" y="22" width="64" height="64" fill={P} /><rect x="53" y="27" width="54" height="42" fill={T} /><circle cx="71" cy="45" r="7" fill={P} /><circle cx="90" cy="45" r="7" fill={P} /><path d="M58 69q3-15 13-15t13 15zM77 69q3-15 13-15t13 15z" fill={D} /><path d="M80 22l-6 30 9 8-7 26" stroke={D} strokeWidth="1.6" fill="none" /></g>,
  cuadro: <><rect x="40" y="20" width="80" height="64" fill={G} /><rect x="48" y="28" width="64" height="48" fill={T} /><path d="M48 66l18-20 14 14 12-9 20 18v7H48z" fill={D} opacity=".55" /><circle cx="96" cy="40" r="6" fill={P} /></>,
  cuerda: <><path d="M44 66q14-34 36-10t36-12" stroke={G} strokeWidth="8" fill="none" strokeLinecap="round" /><circle cx="78" cy="56" r="12" fill="none" stroke={G} strokeWidth="8" /><path d="M116 44l9-6M117 46l10 0M116 48l8 6" stroke={G} strokeWidth="2.5" /></>,
  recibo: <><path d="M58 16h44v72l-7-5-7 5-8-5-8 5-7-5-7 5z" fill={P} /><path d="M66 28h28M66 38h18M88 38h6M66 47h16M88 47h6M66 64h28" stroke={D} strokeWidth="2.6" opacity=".65" /></>,
  mapa: <><path d="M40 30l26-8 28 8 26-8v56l-26 8-28-8-26 8z" fill={P} /><path d="M66 22v56M94 30v56" stroke={D} opacity=".25" strokeWidth="2" /><path d="M48 70q14-28 30-18t32-18" stroke={T} strokeWidth="3" strokeDasharray="4 5" fill="none" /><path d="M104 30l10 10M114 30l-10 10" stroke={R} strokeWidth="4" /></>,
  vela: <><rect x="70" y="42" width="20" height="38" fill={P} /><path d="M70 50q5 9 8 0t8 4 4-6v-6H70z" fill="#fff" /><path d="M80 18q11 13 0 23-11-10 0-23z" fill={G} /><ellipse cx="80" cy="82" rx="26" ry="5" fill={S} /></>,
  joya: <><path d="M50 26q30 44 60 0" stroke={G} strokeWidth="4" fill="none" /><path d="M66 50h28l9 12-23 24-23-24z" fill={R} /><path d="M57 62h46M66 50l14 36 14-36" stroke={P} strokeWidth="1.5" fill="none" opacity=".7" /></>,
  puerta: <><rect x="56" y="12" width="48" height="78" fill={W} /><rect x="62" y="19" width="36" height="26" fill={D} opacity=".3" /><rect x="62" y="52" width="36" height="30" fill={D} opacity=".3" /><circle cx="96" cy="50" r="3.5" fill={G} /><path d="M100 42l12-8M100 50h14M100 58l12 8" stroke={R} strokeWidth="2.5" /></>,
  planta: <><path d="M64 64h32l-5 24H69z" fill={W} /><path d="M80 64V36M80 52q-22 0-24-20 22 0 24 20zM80 44q18-2 22-22-20 2-22 22z" fill={T} stroke={T} strokeWidth="3" /><circle cx="98" cy="58" r="5" fill={R} /></>,
  camara: <><rect x="44" y="34" width="72" height="46" rx="7" fill={D} /><path d="M66 34l5-9h18l5 9z" fill={D} /><circle cx="80" cy="57" r="16" fill={S} /><circle cx="80" cy="57" r="9" fill={T} /><circle cx="106" cy="43" r="3" fill={R} /></>,
  ticket: <g transform="rotate(-8 80 54)"><path d="M42 34h76v12a8 8 0 0 0 0 16v12H42V62a8 8 0 0 0 0-16z" fill={G} /><path d="M94 36v36" stroke={D} strokeDasharray="4 4" strokeWidth="2" /><path d="M54 46h30M54 56h20" stroke={D} strokeWidth="3.4" /></g>,
  cuchillo: <g transform="rotate(-20 80 54)"><path d="M36 50h54v12H56q-14 0-20-12z" fill={S} /><rect x="90" y="48" width="34" height="13" rx="4" fill={W} /></g>,
  linterna: <><path d="M20 30l54 14v18L20 80z" fill={G} opacity=".35" /><path d="M74 42l14 4h32v14H88l-14 4z" fill={D} /><rect x="98" y="43" width="9" height="4" fill={R} /></>,
  tela: <><path d="M50 34l14-8 10 6 14-6 20 12-4 14 6 14-14 14-16-4-12 6-18-10 4-14z" fill={R} /><path d="M58 40l40 34M66 34l36 30M54 52l30 26" stroke={P} strokeWidth="1.5" opacity=".5" /></>,
  panel: <><rect x="52" y="16" width="56" height="74" rx="4" fill={S} />{[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <rect key={r + '' + c} x={60 + c * 15} y={42 + r * 14} width="10" height="9" rx="2" fill={r === 1 && c === 2 ? R : D} />))}<rect x="60" y="23" width="40" height="12" fill={T} /></>,
}
/** Con `photo` muestra la fotografía del caso; sin ella, el dibujo. */
export function Evidence({ pic, n, photo, className }: { pic: Pic; n?: number; photo?: string; className?: string }) {
  if (photo) return (
    <span className={'relative block overflow-hidden ' + (className ?? '')}>
      <img src={`ev/${photo}.webp`} alt="" loading="lazy" decoding="async" width={880} height={550} className="size-full object-cover" />
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
      {n != null && (
        <span aria-hidden className="absolute bottom-2 right-2 grid size-7 place-items-center rounded-md bg-[#f2c230] font-display text-sm font-bold text-[#1a1430] shadow">{n}</span>
      )}
    </span>
  )
  return (
    <svg viewBox="0 0 160 104" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <defs><radialGradient id="vig" cx=".5" cy=".45" r=".75"><stop stopColor="#8478a8" /><stop offset="1" stopColor="#2f2748" /></radialGradient></defs>
      <rect width="160" height="104" fill="url(#vig)" /><ellipse cx="80" cy="90" rx="58" ry="7" fill="#150f2b" opacity=".45" />{art[pic]}
      {n != null && <g><path d="M132 98l9-24h4l9 24z" fill="#f2c230" /><text x="143" y="95" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1a1430">{n}</text></g>}
      <path d="M8 98h30M8 95v6M18 96v4M28 96v4M38 95v6" stroke="#fff" strokeWidth="1.2" opacity=".7" />
    </svg>
  )
}
