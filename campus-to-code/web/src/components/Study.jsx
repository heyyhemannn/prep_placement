import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Icon from './Icon';
import { Mascot } from './Illustrations';
import { useProgress } from '@/lib/store';
import { fix, options, toggleStudied } from '@/lib/directory';

export function StudyButton({ id, title, small = true }) {
  const { state, update } = useProgress();
  const done = !!state.studied[id];
  return (
    <motion.button type="button" className={'btn' + (small ? ' small' : '') + (done ? '' : ' primary')} aria-pressed={done} whileTap={{ scale: 0.94 }} onClick={() => toggleStudied(update, id, title)}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={String(done)} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          {done ? <><Icon name="check" size={16} />Studied</> : 'Mark studied'}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

export function Block({ kind, title, icon, children }) {
  return (
    <motion.section className={'block ' + kind} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.35 }}>
      <h3><Icon name={icon} size={16} />{title}</h3>
      {children}
    </motion.section>
  );
}

export function Code({ children }) {
  const [copied, setCopied] = useState(false);
  const text = fix(children);
  return (
    <div style={{ position: 'relative' }}>
      <pre className="code"><code>{text}</code></pre>
      <button type="button" className="btn small" style={{ position: 'absolute', top: 8, right: 8, minHeight: 30, background: 'rgba(255,255,255,.08)', color: '#D6F5EF', borderColor: 'rgba(255,255,255,.15)' }}
        onClick={() => { navigator.clipboard?.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? 'Copied' : 'Copy'}</button>
    </div>
  );
}

export function RevealAnswer({ children, label = 'Show answer' }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn small reveal-btn" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide answer' : label}</button>
      <AnimatePresence>{open && <motion.div className="answer" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>{fix(children)}</motion.div>}</AnimatePresence>
    </>
  );
}

/** A one-question check with instant feedback and an explanation. */
export function Quiz({ id, question, context, answer, others, why, onPass }) {
  const [pick, setPick] = useState(null);
  const opts = options(id, answer, others);
  const ok = pick === answer;
  return (
    <div className="quiz-opts">
      {context && <p className="muted">{context}</p>}
      <p style={{ fontWeight: 700 }}>{question}</p>
      {opts.map((o, k) => {
        const cls = pick == null ? '' : o === answer ? ' correct' : o === pick ? ' incorrect' : '';
        return (
          <motion.button key={o} type="button" className={'choice' + cls} disabled={pick != null} whileTap={{ scale: 0.98 }} animate={pick === o && !ok ? { x: [0, -6, 6, -3, 3, 0] } : {}}
            onClick={() => { setPick(o); if (o === answer) onPass?.(); }}>
            <kbd>{String.fromCharCode(65 + k)}</kbd><span>{o}</span>
          </motion.button>
        );
      })}
      <AnimatePresence>
        {pick != null && (
          <motion.div className={'sheet ' + (ok ? 'good' : 'bad')} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Mascot mood={ok ? 'cheer' : 'oops'} size={64} />
            <div style={{ display: 'grid', gap: 6 }}>
              <b>{ok ? 'Correct!' : 'Not quite. Answer: ' + answer}</b>
              {why && <p style={{ fontSize: '.92rem' }}>{why}</p>}
              {!ok && <button type="button" className="btn small" style={{ justifySelf: 'start' }} onClick={() => setPick(null)}>Try again</button>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Expandable lesson card used by every subject. */
export function LessonCard({ n, id, title, subtitle, children, defaultOpen = false }) {
  const { state } = useProgress();
  const [open, setOpen] = useState(defaultOpen);
  const done = !!state.studied[id];
  return (
    <motion.article className="card unit-card" layout initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-30px' }} transition={{ duration: 0.35 }} style={done ? { borderColor: 'var(--good)' } : {}}>
      <button type="button" className="unit-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className={'unit-num' + (done ? ' done' : '')}>{done ? <Icon name="check" size={18} /> : n}</span>
        <span style={{ flex: 1, minWidth: 0 }}><b style={{ fontSize: '1.05rem' }}>{title}</b>{subtitle && <><br /><span className="muted" style={{ fontSize: '.85rem' }}>{subtitle}</span></>}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} style={{ display: 'grid' }}><Icon name="chevron" /></motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div className="detail" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }} style={{ overflow: 'hidden' }}>
            {children}
            <div><StudyButton id={id} title={title} small={false} /></div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

export const yt = (id) => 'https://www.youtube.com/watch?v=' + id;
export function VideoLink({ id, title }) {
  return <a className="item" href={yt(id)} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', color: 'var(--ink)' }}><span className="stat-tile tone-accent" style={{ width: 36, height: 36 }}><Icon name="play" size={16} /></span><span style={{ flex: 1 }}>{title}</span><Icon name="external" size={16} /></a>;
}
