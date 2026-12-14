import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import Link from './Link';
import Icon from './Icon';
import { Mascot } from './Illustrations';
import { coachMessages } from '@/lib/coach';

const moods = { comeback: 'wave', streak: 'oops', rest: 'sleepy', goal: 'cheer', cards: 'think', weak: 'think', start: 'happy', week: 'cheer' };

// Byte speaks from your actual record: streak, goal, due cards and weakest lesson.
export default function Coach({ state }) {
  const all = coachMessages(state);
  const [i, setI] = useState(0);
  const m = all[i % all.length];
  return (
    <section className="card" aria-label="Your coach" style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0,1fr)', gap: 14, alignItems: 'center' }}>
      <Mascot mood={moods[m.id] || 'happy'} size={104} />
      <AnimatePresence mode="wait">
        <motion.div key={m.id} className="bubble" initial={{ opacity: 0, x: 14, scale: 0.97 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: -10 }} transition={{ type: 'spring', stiffness: 320, damping: 26 }} style={{ display: 'grid', gap: 8 }}>
          <span className="eyebrow"><Icon name="sparkles" size={14} />Byte · your coach{all.length > 1 ? ' · ' + ((i % all.length) + 1) + '/' + all.length : ''}</span>
          <b style={{ fontSize: '1.15rem' }}>{m.title}</b>
          <span className="muted">{m.body}</span>
          <span style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Link className="btn primary small" href={m.href}>{m.cta}<Icon name="arrow" size={16} /></Link>
            {all.length > 1 && <button type="button" className="btn ghost small" onClick={() => setI(i + 1)}>Next tip</button>}
          </span>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
