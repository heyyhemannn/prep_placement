import { motion } from 'framer-motion';
import { P } from './Icon';

/* Original illustrations for Campus to Code. Character colours are fixed so Byte looks the same in
   both themes; backgrounds use theme tokens. No red anywhere. */
const TEAL = '#17A398', TEAL_D = '#0B6E66', GLOW = '#8FF5E4', AMBER = '#F2B84B', AMBER_D = '#C98A17', INK = '#0E1B24', CREAM = '#FFF8E8';

const loop = (duration, delay = 0) => ({ duration, repeat: Infinity, ease: 'easeInOut', delay });

/** Byte, the study buddy. mood: happy | cheer | think | sleepy | oops | wave */
export function Mascot({ mood = 'happy', size = 120, className, title }) {
  const eyes = {
    happy: <><path d="M40 46q6-8 12 0M68 46q6-8 12 0" /></>,
    cheer: <><path d="M40 44q6-9 12 0M68 44q6-9 12 0" /></>,
    wave: <><path d="M40 46q6-8 12 0M68 46q6-8 12 0" /></>,
    think: <><ellipse cx="50" cy="40" rx="5" ry="7" fill={GLOW} stroke="none" /><ellipse cx="78" cy="40" rx="5" ry="7" fill={GLOW} stroke="none" /></>,
    sleepy: <><path d="M40 46h12M68 46h12" /></>,
    oops: <><ellipse cx="46" cy="46" rx="5" ry="6" fill={GLOW} stroke="none" /><ellipse cx="74" cy="46" rx="5" ry="6" fill={GLOW} stroke="none" /><path d="M39 35l12 4M81 35l-12 4" /></>,
  }[mood];
  const mouth = { happy: 'M52 56q8 7 16 0', wave: 'M52 56q8 7 16 0', cheer: 'M50 54q10 14 20 0z', think: 'M56 58h10', sleepy: 'M56 58q4 2 8 0', oops: 'M53 60q7-6 14 0' }[mood];
  const armL = mood === 'cheer' ? { rotate: [-150, -130, -150] } : mood === 'think' ? { rotate: -120 } : { rotate: [8, 14, 8] };
  const armR = mood === 'cheer' ? { rotate: [150, 130, 150] } : mood === 'wave' ? { rotate: [140, 100, 140] } : { rotate: [-8, -14, -8] };
  return (
    <svg className={className} width={size} height={size * 1.08} viewBox="0 0 120 130" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <ellipse cx="60" cy="124" rx="30" ry="5" fill="rgba(0,0,0,.14)" />
      <motion.g animate={{ y: mood === 'sleepy' ? [0, 2, 0] : [0, -4, 0] }} transition={loop(mood === 'cheer' ? 0.7 : 2.6)}>
        {/* arms */}
        <motion.g style={{ originX: '34px', originY: '84px' }} animate={armL} transition={loop(mood === 'cheer' ? 0.7 : 2.6)}>
          <rect x="16" y="80" width="22" height="11" rx="5.5" fill={TEAL_D} />
          <circle cx="16" cy="85.5" r="6" fill={TEAL} />
        </motion.g>
        <motion.g style={{ originX: '86px', originY: '84px' }} animate={armR} transition={loop(mood === 'wave' ? 0.9 : mood === 'cheer' ? 0.7 : 2.6)}>
          <rect x="82" y="80" width="22" height="11" rx="5.5" fill={TEAL_D} />
          <circle cx="104" cy="85.5" r="6" fill={TEAL} />
        </motion.g>
        {/* body and feet */}
        <rect x="40" y="108" width="14" height="10" rx="5" fill={TEAL_D} /><rect x="66" y="108" width="14" height="10" rx="5" fill={TEAL_D} />
        <rect x="32" y="70" width="56" height="44" rx="18" fill={TEAL} />
        <rect x="44" y="80" width="32" height="22" rx="9" fill={CREAM} />
        <path d="M62 83l-7 10h6l-3 7 9-11h-6z" fill={AMBER} />
        {/* antenna */}
        <path d="M60 16V5" stroke={TEAL_D} strokeWidth="3" strokeLinecap="round" />
        <motion.circle cx="60" cy="5" r="5" fill={AMBER} animate={{ opacity: [1, 0.55, 1], scale: [1, 1.15, 1] }} transition={loop(1.6)} />
        {/* head */}
        <rect x="16" y="14" width="88" height="62" rx="26" fill={TEAL} />
        <rect x="16" y="14" width="88" height="62" rx="26" fill="url(#byte-shine)" />
        <rect x="26" y="25" width="68" height="42" rx="17" fill={INK} />
        <motion.g fill="none" stroke={GLOW} strokeWidth="3.4" strokeLinecap="round" animate={mood === 'sleepy' ? {} : { scaleY: [1, 1, 0.1, 1] }} style={{ originY: '44px' }} transition={{ duration: 4, times: [0, 0.9, 0.95, 1], repeat: Infinity }}>
          {eyes}
        </motion.g>
        <path d={mouth} fill={mood === 'cheer' ? GLOW : 'none'} stroke={GLOW} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="34" cy="58" r="4" fill={AMBER} opacity=".45" /><circle cx="86" cy="58" r="4" fill={AMBER} opacity=".45" />
        {mood === 'sleepy' && <motion.text x="96" y="18" fontSize="14" fontWeight="800" fill={TEAL_D} animate={{ y: [18, 8], opacity: [1, 0] }} transition={loop(2)}>z</motion.text>}
        {mood === 'think' && <motion.g animate={{ opacity: [0.4, 1, 0.4] }} transition={loop(1.8)}><circle cx="104" cy="16" r="3" fill={AMBER} /><circle cx="112" cy="8" r="4.5" fill={AMBER} /></motion.g>}
      </motion.g>
      {mood === 'cheer' && [0, 1, 2].map((i) => (
        <motion.path key={i} d="M0-6l1.8 4.2L6 0l-4.2 1.8L0 6l-1.8-4.2L-6 0l4.2-1.8z" fill={AMBER} initial={{ x: [14, 106, 100][i], y: [30, 26, 70][i] }} animate={{ scale: [0.4, 1.2, 0.4], rotate: [0, 90] }} transition={loop(1.2, i * 0.3)} />
      ))}
      <defs><linearGradient id="byte-shine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".28" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
    </svg>
  );
}

/** Byte with a speech bubble. */
export function MascotSays({ mood = 'happy', children, size = 96 }) {
  return (
    <div className="mascot-says">
      <Mascot mood={mood} size={size} />
      <motion.div className="bubble" initial={{ opacity: 0, scale: 0.9, x: -8 }} animate={{ opacity: 1, scale: 1, x: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }}>{children}</motion.div>
    </div>
  );
}

/** Course illustrations: quant, logic, english, technical. */
export function CourseArt({ course, size = 160 }) {
  const art = {
    quant: (
      <>
        <circle cx="80" cy="62" r="52" fill="var(--gold-soft)" />
        <rect x="46" y="26" width="58" height="76" rx="10" fill={INK} />
        <rect x="53" y="33" width="44" height="18" rx="4" fill={GLOW} /><text x="93" y="47" textAnchor="end" fontSize="13" fontWeight="800" fill={INK} fontFamily="ui-monospace,monospace">42%</text>
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={r + '' + c} x={53 + c * 15} y={57 + r * 13} width="11" height="9" rx="2.5" fill={r === 2 && c === 2 ? AMBER : '#2E4450'} />))}
        <motion.g animate={{ y: [0, -4, 0] }} transition={loop(2.2)}>
          <ellipse cx="122" cy="92" rx="16" ry="6" fill={AMBER_D} /><rect x="106" y="80" width="32" height="12" fill={AMBER} /><ellipse cx="122" cy="80" rx="16" ry="6" fill="#F7CF7A" />
          <ellipse cx="122" cy="74" rx="16" ry="6" fill={AMBER_D} /><rect x="106" y="66" width="32" height="8" fill={AMBER} /><ellipse cx="122" cy="66" rx="16" ry="6" fill="#F7CF7A" />
        </motion.g>
        <motion.text x="22" y="40" fontSize="22" fontWeight="800" fill={TEAL_D} animate={{ rotate: [-8, 8, -8] }} transition={loop(3)}>÷</motion.text>
        <text x="24" y="98" fontSize="20" fontWeight="800" fill={AMBER_D}>π</text>
      </>
    ),
    logic: (
      <>
        <circle cx="80" cy="62" r="52" fill="var(--blue-soft)" />
        <motion.g animate={{ x: [0, 3, 0] }} transition={loop(2.4)}>
          <path d="M34 42h28v10a7 7 0 1 1 0 14v10H34V66a7 7 0 1 0 0-14z" fill={TEAL} />
        </motion.g>
        <motion.g animate={{ x: [0, -3, 0] }} transition={loop(2.4)}>
          <path d="M66 42h28v34H66V66a7 7 0 1 1 0-14z" fill="#2B5C8A" />
          <path d="M66 76h28v28H66z" fill={AMBER} /><circle cx="80" cy="76" r="7" fill={AMBER} />
        </motion.g>
        <motion.g animate={{ y: [0, -5, 0] }} transition={loop(2)}>
          <circle cx="122" cy="40" r="15" fill={AMBER} /><rect x="115" y="54" width="14" height="10" rx="3" fill="#8A9AA4" />
          <path d="M117 40q5 6 10 0" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <motion.path d="M122 14v-6M140 22l5-4M104 22l-5-4" stroke={AMBER_D} strokeWidth="3" strokeLinecap="round" animate={{ opacity: [0.2, 1, 0.2] }} transition={loop(1.4)} />
        </motion.g>
      </>
    ),
    english: (
      <>
        <circle cx="80" cy="62" r="52" fill="var(--good-soft)" />
        <path d="M24 96V44q28-8 56 4 28-12 56-4v52q-28-8-56 4-28-12-56-4z" fill={TEAL_D} />
        <path d="M30 90V46q24-6 48 4v46q-24-10-48-6z" fill={CREAM} /><path d="M82 50q24-10 48-4v44q-24-4-48 6z" fill="#FFFDF7" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M38 ${58 + i * 8}h32M90 ${58 + i * 8}h32`} stroke="#C9D4D0" strokeWidth="3" strokeLinecap="round" />)}
        <motion.g animate={{ y: [0, -6, 0], rotate: [-3, 3, -3] }} transition={loop(2.6)}>
          <rect x="96" y="6" width="46" height="30" rx="10" fill={AMBER} /><path d="M106 36l-4 9 12-9z" fill={AMBER} />
          <text x="119" y="27" textAnchor="middle" fontSize="16" fontWeight="800" fill={INK}>Aa</text>
        </motion.g>
        <motion.g animate={{ y: [0, -4, 0] }} transition={loop(2.2, 0.4)}>
          <rect x="18" y="14" width="40" height="24" rx="9" fill={INK} /><text x="38" y="31" textAnchor="middle" fontSize="13" fontWeight="800" fill={GLOW}>“…”</text>
        </motion.g>
      </>
    ),
    technical: (
      <>
        <circle cx="80" cy="62" r="52" fill="var(--accent-soft)" />
        <rect x="32" y="30" width="96" height="60" rx="8" fill={INK} /><rect x="38" y="36" width="84" height="48" rx="4" fill="#132833" />
        <text x="80" y="66" textAnchor="middle" fontSize="20" fontWeight="800" fill={GLOW} fontFamily="ui-monospace,monospace">{'</>'}</text>
        <path d="M22 92h116l-8 10H30z" fill="#8A9AA4" />
        <motion.g style={{ originX: '132px', originY: '28px' }} animate={{ rotate: 360 }} transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}>
          <circle cx="132" cy="28" r="11" fill={AMBER} /><circle cx="132" cy="28" r="4" fill={INK} />
          {[0, 60, 120, 180, 240, 300].map((a) => <rect key={a} x="129" y="13" width="6" height="6" rx="1" fill={AMBER} transform={`rotate(${a} 132 28)`} />)}
        </motion.g>
      </>
    ),
  }[course] || null;
  return <svg width={size} height={size * 0.75} viewBox="0 0 160 120" aria-hidden="true">{art}</svg>;
}

const tiers = { bronze: ['#B07A45', '#D9A46E'], silver: ['#8C9BA5', '#C5D0D6'], gold: [AMBER_D, AMBER], teal: [TEAL_D, TEAL] };
/** Achievement badge: hexagon medal with ribbons and a centre icon. */
export function Badge({ icon = 'star', tier = 'gold', won = true, size = 84 }) {
  const [dark, light] = won ? tiers[tier] : ['#9AA5AC', '#C9D1D5'];
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 100 110" aria-hidden="true" style={{ filter: won ? 'none' : 'grayscale(1)', opacity: won ? 1 : 0.55 }}>
      <path d="M30 70l-8 36 14-8 10 10 6-34z" fill={won ? TEAL_D : '#8C979D'} /><path d="M70 70l8 36-14-8-10 10-6-34z" fill={won ? TEAL : '#A9B3B8'} />
      <path d="M50 4l38 22v44L50 92 12 70V26z" fill={dark} />
      <path d="M50 12l31 18v36L50 84 19 66V30z" fill={light} />
      <path d="M50 12l31 18v12L50 24 19 42V30z" fill="#fff" opacity=".22" />
      <g transform="translate(32 30) scale(1.5)" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d={won ? P[icon] || P.star : P.lock} /></g>
    </svg>
  );
}

/** Reward chest; opens with light rays when `open`. */
export function Chest({ open = false, size = 110 }) {
  return (
    <svg width={size} height={size * 0.9} viewBox="0 0 120 108" aria-hidden="true">
      {open && <motion.g initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1, rotate: 20 }} transition={{ duration: 0.8 }} style={{ originX: '60px', originY: '50px' }}>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M60 50l-5-40h10z" fill={AMBER} opacity=".35" transform={`rotate(${a} 60 50)`} />)}
      </motion.g>}
      <ellipse cx="60" cy="102" rx="40" ry="5" fill="rgba(0,0,0,.12)" />
      <rect x="18" y="52" width="84" height="48" rx="8" fill="#8A5A2B" />
      <rect x="18" y="66" width="84" height="8" fill="#6E4520" />
      <rect x="54" y="52" width="12" height="48" fill={AMBER} /><rect x="51" y="62" width="18" height="16" rx="4" fill={AMBER_D} /><circle cx="60" cy="70" r="3" fill={INK} />
      {open && <motion.g initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
        <circle cx="44" cy="50" r="7" fill={AMBER} /><circle cx="60" cy="46" r="8" fill="#F7CF7A" /><circle cx="76" cy="50" r="7" fill={AMBER} />
      </motion.g>}
      <motion.g style={{ originX: '18px', originY: '52px' }} animate={{ rotate: open ? -38 : 0 }} transition={{ type: 'spring', stiffness: 120, damping: 12 }}>
        <path d="M18 52V40q0-18 42-18t42 18v12z" fill="#A06A35" />
        <rect x="54" y="22" width="12" height="30" fill={AMBER} />
        <path d="M18 52V40q0-18 42-18t42 18v12z" fill="none" stroke="#6E4520" strokeWidth="3" />
      </motion.g>
    </svg>
  );
}

/** Streak flame in amber; grey when not lit. */
export function Flame({ lit = true, size = 28 }) {
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 40 48" aria-hidden="true">
      <defs><linearGradient id={'fl-' + lit} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor={lit ? '#E8892B' : '#AAB4BA'} /><stop offset="1" stopColor={lit ? AMBER : '#D3DADE'} /></linearGradient></defs>
      <motion.path d="M20 2q4 9 11 15t6 15a17 17 0 0 1-34 0q0-7 5-12 1 6 6 7-2-13 6-25z" fill={`url(#fl-${lit})`} animate={lit ? { scaleY: [1, 1.06, 1] } : {}} style={{ originY: '46px' }} transition={loop(1.1)} />
      {lit && <path d="M20 22q3 5 6 8t2 8a8 8 0 0 1-16 0q0-5 4-8 1 3 3 3-1-6 1-11z" fill="#FFE7A3" />}
    </svg>
  );
}

/** XP gem. */
export function Gem({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 3h12l4 6-10 12L2 9z" fill={AMBER} /><path d="M6 3l3 6h6l3-6M2 9h20M9 9l3 12 3-12" fill="none" stroke={AMBER_D} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M7 4.5l2 4H4.5z" fill="#fff" opacity=".45" />
    </svg>
  );
}

/** Scene art for page headers. */
export function Scene({ name, size = 220 }) {
  const scenes = {
    library: (
      <>
        <rect x="18" y="104" width="184" height="8" rx="3" fill={INK} /><rect x="18" y="52" width="184" height="6" rx="3" fill={INK} opacity=".5" />
        {[[26, 62, 18, TEAL], [46, 70, 14, AMBER], [62, 58, 20, '#2B5C8A'], [84, 66, 16, '#2F7D4F'], [102, 60, 18, TEAL_D], [148, 70, 14, '#8A9AA4'], [164, 62, 18, AMBER_D], [184, 68, 14, TEAL]].map(([x, y, w, c], i) => (
          <motion.rect key={i} x={x} y={y} width={w} height={104 - y} rx="3" fill={c} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.05, type: 'spring' }} />
        ))}
        <motion.g animate={{ rotate: [-14, -10, -14] }} style={{ originX: '130px', originY: '104px' }} transition={loop(3)}><rect x="122" y="62" width="16" height="42" rx="3" fill={AMBER} /></motion.g>
        <motion.g animate={{ y: [0, -6, 0] }} transition={loop(2.4)}><rect x="132" y="8" width="56" height="32" rx="12" fill={TEAL} /><text x="160" y="30" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">A+</text><path d="M146 40l-4 8 12-8z" fill={TEAL} /></motion.g>
        <path d="M30 52q-6-20 6-28 6 12-6 28zM36 52q4-18 18-20-2 14-18 20z" fill="#2F7D4F" />
      </>
    ),
    plan: (
      <>
        <path d="M24 28l56-12 60 12 56-12v100l-56 12-60-12-56 12z" fill="var(--surface)" stroke="var(--line-strong)" strokeWidth="2" />
        <path d="M80 16v100M140 28v100" stroke="var(--line)" strokeWidth="2" />
        <motion.path d="M40 104c20-10 30-40 54-36s30-30 50-40 24-6 36-8" fill="none" stroke={TEAL} strokeWidth="4" strokeDasharray="2 9" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6 }} />
        <circle cx="40" cy="104" r="6" fill={TEAL_D} />
        <motion.g animate={{ y: [0, -6, 0] }} transition={loop(1.8)}><path d="M180 6a12 12 0 0 1 12 12c0 9-12 22-12 22s-12-13-12-22A12 12 0 0 1 180 6z" fill={AMBER} /><circle cx="180" cy="18" r="4.5" fill={INK} /></motion.g>
        <motion.g style={{ originX: '196px', originY: '104px' }} animate={{ rotate: [0, 360] }} transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}><circle cx="196" cy="104" r="14" fill={INK} /><path d="M196 92l4 12-4 12-4-12z" fill={AMBER} /></motion.g>
      </>
    ),
    news: (
      <>
        <rect x="30" y="20" width="132" height="100" rx="10" fill="var(--surface)" stroke="var(--line-strong)" strokeWidth="2" />
        <rect x="42" y="32" width="108" height="10" rx="3" fill={INK} /><rect x="42" y="50" width="50" height="38" rx="5" fill={TEAL} /><circle cx="56" cy="62" r="6" fill={AMBER} /><path d="M42 88l18-14 12 8 20-14v20z" fill={TEAL_D} />
        {[0, 1, 2, 3].map((i) => <rect key={i} x="100" y={52 + i * 9} width="50" height="4" rx="2" fill="var(--line-strong)" />)}
        {[0, 1].map((i) => <rect key={i} x="42" y={96 + i * 9} width="108" height="4" rx="2" fill="var(--line-strong)" />)}
        <circle cx="182" cy="46" r="24" fill={INK} /><circle cx="182" cy="46" r="18" fill="#132833" />
        <motion.path d="M182 46V34" stroke={AMBER} strokeWidth="3" strokeLinecap="round" style={{ originX: '182px', originY: '46px' }} animate={{ rotate: 360 }} transition={{ duration: 6, repeat: Infinity, ease: 'linear' }} />
        <path d="M182 46l8 4" stroke={GLOW} strokeWidth="3" strokeLinecap="round" />
        {[0, 1, 2].map((i) => <motion.path key={i} d={`M${170 + i * 8} ${92 - i * 8}a${20 + i * 10} ${20 + i * 10} 0 0 1 ${20 + i * 10} ${20 + i * 10}`} fill="none" stroke={TEAL} strokeWidth="3.5" strokeLinecap="round" animate={{ opacity: [0.2, 1, 0.2] }} transition={loop(1.5, i * 0.25)} />)}
      </>
    ),
    progress: (
      <>
        {[[34, 70, TEAL_D, '2'], [86, 40, AMBER, '1'], [138, 84, '#8A9AA4', '3']].map(([x, h, c, n], i) => (
          <motion.g key={n} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} style={{ originY: '128px' }} transition={{ delay: 0.1 * i, type: 'spring', stiffness: 120 }}>
            <rect x={x} y={h} width="48" height={128 - h} rx="6" fill={c} /><text x={x + 24} y={h + 26} textAnchor="middle" fontSize="18" fontWeight="800" fill={INK}>{n}</text>
          </motion.g>
        ))}
        <motion.g animate={{ y: [0, -5, 0] }} transition={loop(2)}>
          <path d="M96 8h28v12a14 14 0 0 1-28 0z" fill={AMBER} /><path d="M96 12h-6a6 6 0 0 0 6 8M124 12h6a6 6 0 0 1-6 8" fill="none" stroke={AMBER_D} strokeWidth="3" /><rect x="106" y="32" width="8" height="5" fill={AMBER_D} />
        </motion.g>
        <motion.path d="M186 96l20-30M206 66l-12 2M206 66l-1 12" fill="none" stroke={TEAL} strokeWidth="5" strokeLinecap="round" animate={{ y: [4, -2, 4] }} transition={loop(2)} />
        <rect x="20" y="126" width="180" height="6" rx="3" fill={INK} />
      </>
    ),
    cards: (
      <>
        <motion.g animate={{ rotate: [-12, -9, -12] }} style={{ originX: '90px', originY: '120px' }} transition={loop(3)}><rect x="46" y="22" width="74" height="98" rx="12" fill="#2B5C8A" /></motion.g>
        <motion.g animate={{ rotate: [10, 13, 10] }} style={{ originX: '130px', originY: '120px' }} transition={loop(3, 0.4)}><rect x="104" y="22" width="74" height="98" rx="12" fill={AMBER} /><text x="141" y="80" textAnchor="middle" fontSize="34" fontWeight="800" fill={INK}>✓</text></motion.g>
        <motion.g animate={{ y: [0, -6, 0] }} transition={loop(2.4)}><rect x="72" y="14" width="76" height="104" rx="12" fill="var(--surface)" stroke={TEAL} strokeWidth="3" /><text x="110" y="74" textAnchor="middle" fontSize="40" fontWeight="800" fill={TEAL}>?</text></motion.g>
      </>
    ),
    devices: (
      <>
        <rect x="18" y="26" width="40" height="70" rx="8" fill={INK} /><rect x="23" y="34" width="30" height="50" rx="3" fill={GLOW} opacity=".9" /><rect x="27" y="40" width="22" height="5" rx="2" fill={TEAL_D} />
        <rect x="76" y="30" width="86" height="56" rx="6" fill={INK} /><rect x="82" y="36" width="74" height="44" rx="2" fill={GLOW} opacity=".9" /><rect x="88" y="42" width="40" height="5" rx="2" fill={TEAL_D} /><path d="M66 90h106l-6 8H72z" fill="#8A9AA4" />
        <rect x="176" y="30" width="34" height="56" rx="6" fill={INK} /><rect x="180" y="36" width="26" height="42" rx="2" fill={GLOW} opacity=".9" />
        {[[58, 60, 76], [162, 60, 176]].map(([a, y, b], i) => <motion.path key={i} d={`M${a + 2} ${y}h${b - a - 4}`} stroke={AMBER} strokeWidth="4" strokeLinecap="round" strokeDasharray="4 6" animate={{ strokeDashoffset: [0, -20] }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} />)}
        <motion.circle cx="119" cy="112" r="8" fill={TEAL} animate={{ scale: [1, 1.3, 1], opacity: [1, 0.6, 1] }} transition={loop(1.4)} />
      </>
    ),
  };
  return <svg width={size} height={size * 0.64} viewBox="0 0 220 140" aria-hidden="true">{scenes[name]}</svg>;
}

/** Page banner with an illustration. */
export function PageHero({ eyebrow, title, children, art, tone = 'accent' }) {
  return (
    <motion.header className={'page-hero hero-' + tone} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}>
      <div className="page-hero-copy">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {children}
      </div>
      <div className="page-hero-art">{art}</div>
    </motion.header>
  );
}
