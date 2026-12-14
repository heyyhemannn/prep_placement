'use client';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import Icon from './Icon';
import { coachMessages } from '@/lib/coach';

const icons = { comeback: 'refresh', streak: 'flame', rest: 'sun', goal: 'target', cards: 'layers', weak: 'brain', start: 'sparkles', week: 'trophy' };
const tones = { accent: 'tone-accent', bad: 'tone-bad', good: 'tone-good', gold: 'tone-gold', blue: 'tone-blue' };

// A coach that speaks from your actual record: streak, goal, due cards and weakest lesson.
export default function Coach({ state }) {
  const all = coachMessages(state);
  const [i, setI] = useState(0);
  const m = all[i % all.length];
  return (
    <section className="card" aria-label="Your coach" style={{ display: 'grid', gap: 12, position: 'relative', overflow: 'hidden' }}>
      <div className="row"><p className="eyebrow"><Icon name="sparkles" size={16} />Your coach</p>{all.length > 1 && <span className="muted" style={{ fontSize: '.8rem' }}>{(i % all.length) + 1} of {all.length}</span>}</div>
      <AnimatePresence mode="wait">
        <motion.div key={m.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.22 }} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          <motion.span className={'stat-tile ' + tones[m.tone]} animate={{ rotate: [0, -6, 6, 0] }} transition={{ duration: 0.8, delay: 0.2 }}><Icon name={icons[m.id] || 'sparkles'} size={24} /></motion.span>
          <div style={{ display: 'grid', gap: 6 }}>
            <h2 style={{ fontSize: '1.2rem' }}>{m.title}</h2>
            <p className="muted">{m.body}</p>
          </div>
        </motion.div>
      </AnimatePresence>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Link className="btn primary" href={m.href}>{m.cta}<Icon name="arrow" size={18} /></Link>
        {all.length > 1 && <button type="button" className="btn ghost" onClick={() => setI(i + 1)}>Next tip</button>}
      </div>
    </section>
  );
}
