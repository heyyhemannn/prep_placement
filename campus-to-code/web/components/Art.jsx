'use client';
import { motion } from 'framer-motion';
// Drawn illustrations in the theme's own colours, so they follow light and dark mode.
export function HeroArt({ progress = 0 }) {
  // The climber moves up the route as the 90-day plan is completed.
  const stops = [[36, 246], [112, 200], [158, 150], [168, 96], [172, 54]];
  const at = stops[Math.min(stops.length - 1, Math.floor(progress * (stops.length - 1) + 0.0001))];
  return (
    <svg className="hero-art" viewBox="0 0 300 260" aria-hidden="true" focusable="false">
      <motion.circle cx="226" cy="62" r="28" fill="var(--sun)" animate={{ y: [0, -5, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }} />
      <path d="M0 200 70 96l40 48 60-104 60 88 32-36 38 56v112H0z" fill="var(--art-far)" />
      <path d="m170 40 18 28-12-6-10 12-12-10z" fill="var(--art-snow)" />
      <path d="m0 228 60-56 60 36 70-54 60 42 50-22v86H0z" fill="var(--art-near)" />
      <path d="M0 248q80-30 150-8t150-6v26H0z" fill="var(--art-ground)" />
      <motion.path d="M36 246c44-20 34-42 76-46s38-28 46-50 12-50 14-102" fill="none" stroke="var(--art-snow)" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, ease: 'easeOut' }} />
      {stops.slice(1, 4).map(([x, y]) => <circle key={x} cx={x} cy={y} r="7" fill="var(--art-far)" stroke="var(--art-snow)" strokeWidth="3" />)}
      <path d="M172 50V14" stroke="var(--art-snow)" strokeWidth="3" strokeLinecap="round" />
      <motion.path d="M173 15h38l-8 10 8 10h-38z" fill="var(--sun)" animate={{ skewY: [0, -4, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }} />
      <text x="178" y="29" fontSize="10" fontWeight="700" fontFamily="ui-monospace,monospace" fill="#0E1B24">OFFER</text>
      <motion.g initial={false} animate={{ x: at[0] - 36, y: at[1] - 246 }} transition={{ type: 'spring', stiffness: 60, damping: 14 }}>
        <circle cx="36" cy="246" r="10" fill="var(--art-snow)" stroke="var(--accent)" strokeWidth="4" />
      </motion.g>
    </svg>
  );
}
export function SyncArt() {
  return (
    <svg viewBox="0 0 310 76" width="100%" style={{ maxHeight: 84 }} role="img" aria-label="A phone, a laptop and a tablet showing the same lesson, linked by sync arrows">
      <rect x="18" y="6" width="40" height="66" rx="8" fill="var(--ink)" /><rect x="23" y="14" width="30" height="44" rx="3" fill="var(--surface)" /><rect x="27" y="20" width="22" height="5" rx="2" fill="var(--accent)" /><rect x="27" y="44" width="22" height="8" rx="3" fill="var(--sun)" />
      <motion.path d="M74 30h64M130 22l8 8-8 8M146 48H82M90 40l-8 8 8 8" fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" animate={{ opacity: [1, .45, 1] }} transition={{ duration: 2, repeat: Infinity }} />
      <rect x="152" y="10" width="78" height="50" rx="5" fill="var(--ink)" /><rect x="158" y="16" width="66" height="38" rx="2" fill="var(--surface)" /><rect x="164" y="22" width="34" height="5" rx="2" fill="var(--accent)" /><rect x="164" y="41" width="40" height="8" rx="3" fill="var(--sun)" /><path d="M142 64h98l-6 6h-86z" fill="var(--muted)" />
      <rect x="248" y="12" width="48" height="60" rx="6" fill="var(--ink)" /><rect x="253" y="18" width="38" height="46" rx="2" fill="var(--surface)" /><rect x="257" y="24" width="26" height="5" rx="2" fill="var(--accent)" /><rect x="257" y="48" width="28" height="8" rx="3" fill="var(--sun)" />
    </svg>
  );
}
// A short celebratory burst; Framer Motion skips it when the device asks for reduced motion.
export function Burst({ count = 18 }) {
  const colors = ['var(--accent)', 'var(--sun)', 'var(--good)', 'var(--blue)'];
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}>
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2, dist = 90 + (i % 4) * 26;
        return <motion.span key={i} className="burst" style={{ left: '50%', top: '40%', background: colors[i % colors.length] }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 1 }} animate={{ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist + 40, opacity: 0, rotate: 240, scale: .6 }} transition={{ duration: 1.1, ease: 'easeOut' }} />;
      })}
    </div>
  );
}
