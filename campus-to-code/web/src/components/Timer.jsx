import Link from '@/components/Link';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Icon from './Icon';
import { useProgress } from '@/lib/store';
import { topicTitle } from '@/lib/content';
import { actAdd, clockElapsed, clockLeft, clockShown, clockFinish, actDays, actIndia } from '@/lib/shared';

const device = () => (matchMedia('(pointer:coarse)').matches ? (innerWidth >= 700 ? 'tablet' : 'phone') : 'computer');

// One study clock per account, stored in live.clock, so it keeps running when you switch devices.
export default function Timer() {
  const { state, ready, update } = useProgress();
  const [, tick] = useState(0);
  const [note, setNote] = useState('');
  const c = ready ? state.live?.clock || null : null;

  useEffect(() => {
    const id = setInterval(() => {
      tick((n) => n + 1);
      const clock = state?.live?.clock;
      if (clock?.mode === 'down' && clock.startedAt && clockLeft(clock) <= 0) {
        let saved = 0;
        update((s) => { saved = clockFinish(s, clock.minutes); if (clock.topic && saved) actAdd(s, 'focus', clock.id, saved + ' min on ' + topicTitle(clock.topic)); });
        setNote('Focus session saved · ' + saved + ' min');
      }
    }, 250);
    return () => clearInterval(id);
  }, [state, update]);

  const set = (next) => update((s) => { s.live ??= {}; s.live.clock = next ? { ...next, by: device(), at: Date.now() } : null; });
  const start = (mode, minutes = 0) => { setNote(''); set({ id: Date.now(), mode, minutes, startedAt: Date.now(), elapsed: 0 }); };
  const running = Boolean(c?.startedAt);
  const pct = c?.mode === 'down' ? 1 - clockLeft(c) / (c.minutes * 60000) : 0;
  const today = ready ? actDays(state)[actIndia(Date.now())]?.minutes || 0 : 0;

  return (
    <section className="card timer-card" aria-labelledby="timer-title" style={{ display: 'grid', gap: 14 }}>
      <div className="row"><h2 id="timer-title" style={{ fontSize: '1.15rem' }}>Focus timer</h2><span className="muted" style={{ fontSize: '.8rem' }}>{c ? (running ? 'Running' : 'Paused') + ' · started on ' + c.by : today + ' min saved today'}</span></div>
      {c?.topic && <p className="count" style={{ marginTop: -8 }}>Focusing on <Link href={'/m/' + c.topic.replace(':', '/')}>{topicTitle(c.topic)}</Link></p>}
      <div className="timer-ring">
        <svg width="190" height="190" viewBox="0 0 190 190" aria-hidden="true" style={{ position: 'absolute' }}>
          <circle cx="95" cy="95" r="84" fill="none" stroke="var(--nav-line)" strokeWidth="8" />
          <motion.circle cx="95" cy="95" r="84" fill="none" stroke="var(--sun)" strokeWidth="8" strokeLinecap="round" transform="rotate(-90 95 95)" style={{ pathLength: pct }} />
        </svg>
        <div style={{ height: 190, display: 'grid', placeItems: 'center' }}>
          <div className="timer-digits" role="timer" aria-live="off">{c ? clockShown(c) : '00:00'}</div>
        </div>
      </div>
      {c ? (
        <div className="seg">
          {running ? <button type="button" onClick={() => set({ ...c, elapsed: clockElapsed(c), startedAt: null })}><Icon name="pause" size={16} /> Pause</button>
            : <button type="button" onClick={() => set({ ...c, startedAt: Date.now() })}><Icon name="play" size={16} /> Resume</button>}
          <button type="button" onClick={() => { let m = 0; update((s) => { m = clockFinish(s, clockElapsed(c) / 60000); }); setNote(m ? 'Saved ' + m + ' focus minutes.' : 'Under a minute, so nothing was saved.'); }}>Save</button>
          <button type="button" onClick={() => { set(null); setNote('Timer cleared. Nothing was saved.'); }}>Reset</button>
        </div>
      ) : (
        <div className="seg">
          <button type="button" onClick={() => start('down', 25)}>25 min</button>
          <button type="button" onClick={() => start('down', 50)}>50 min</button>
          <button type="button" onClick={() => start('up')}>Stopwatch</button>
        </div>
      )}
      <p className="muted" role="status" style={{ fontSize: '.85rem', textAlign: 'center', minHeight: '1.3em' }}>{note}</p>
    </section>
  );
}
