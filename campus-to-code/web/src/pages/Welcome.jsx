import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Icon from '@/components/Icon';
import { Mascot } from '@/components/Illustrations';
import { useProgress } from '@/lib/store';
import { goalOptions, profileOf } from '@/lib/coach';
import { roles } from '@/lib/shared';

const steps = ['You', 'Target role', 'Daily goal', 'Reminders'];

export default function Welcome() {
  const { state, ready, update, cloud } = useProgress();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [p, setP] = useState({ name: '', role: roles[0][0], goal: 20, remind: '19:00', news: true, notify: false });
  const [perm, setPerm] = useState('default');
  useEffect(() => { if (ready && profileOf(state)) setP((x) => ({ ...x, ...profileOf(state) })); }, [ready]); // eslint-disable-line
  useEffect(() => { if ('Notification' in window) setPerm(Notification.permission); else setPerm('unsupported'); }, []);

  async function save() {
    let notify = p.notify;
    if (notify && 'Notification' in window && Notification.permission === 'default') notify = (await Notification.requestPermission()) === 'granted';
    if (notify && 'Notification' in window && Notification.permission === 'denied') notify = false;
    update((s) => { s.live ??= {}; s.live.profile = { ...p, notify, at: Date.now() }; });
    navigate('/');
  }

  const set = (k, v) => setP((x) => ({ ...x, [k]: v }));
  return (
    <div className="page">
      <div className="lesson">
        <div className="lesson-top">
          <div className="bar" role="progressbar" aria-label="Setup progress" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={4}><motion.span animate={{ width: ((step + 1) / 4) * 100 + '%' }} /></div>
          <span className="muted" style={{ fontWeight: 700, fontSize: '.85rem' }}>{step + 1} / 4 · {steps[step]}</span>
        </div>
        <AnimatePresence mode="wait">
          <motion.section key={step} className="card" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.25 }} style={{ display: 'grid', gap: 16 }}>
            {step === 0 && <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><Mascot mood="wave" size={96} /><h1 className="prompt">Hi, I’m Byte! What should I call you?</h1></div>
              <label className="field">First name<input autoFocus value={p.name} maxLength={40} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Hemanth" autoComplete="given-name" /></label>
              <p className="muted">It appears only in your own greetings and reminders{cloud.signedIn ? ', and syncs to your devices' : ''}.</p>
            </>}
            {step === 1 && <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><Mascot mood="think" size={80} /><h1 className="prompt">Which role are you aiming for?</h1></div>
              <div className="list" role="radiogroup" aria-label="Target role">
                {roles.map(([name, what]) => (
                  <button key={name} type="button" role="radio" aria-checked={p.role === name} className={'choice'} onClick={() => set('role', name)} style={{ minHeight: 64 }}>
                    <span className="stat-tile tone-accent" style={{ width: 36, height: 36 }}>{p.role === name ? <Icon name="check" size={18} /> : <Icon name="briefcase" size={18} />}</span>
                    <span><b>{name}</b><br /><span className="muted" style={{ fontSize: '.85rem', fontWeight: 500 }}>{what}</span></span>
                  </button>
                ))}
              </div>
            </>}
            {step === 2 && <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><Mascot mood="cheer" size={80} /><h1 className="prompt">Pick a daily goal</h1></div>
              <div className="choices" role="radiogroup" aria-label="Daily goal">
                {goalOptions.map((g) => (
                  <motion.button key={g.minutes} type="button" role="radio" aria-checked={p.goal === g.minutes} aria-pressed={p.goal === g.minutes} className="choice" onClick={() => set('goal', g.minutes)} whileTap={{ scale: 0.97 }}>
                    <span className="stat-tile tone-gold" style={{ width: 40, height: 40 }}><Icon name="target" /></span><span><b>{g.label}</b><br /><span className="muted" style={{ fontWeight: 500 }}>{g.note}</span></span>
                  </motion.button>
                ))}
              </div>
              <p className="muted">Lessons count as about 5 minutes, each flashcard 1 minute, plus focus-timer time. Change it any time.</p>
            </>}
            {step === 3 && <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><Mascot mood="happy" size={80} /><h1 className="prompt">When should I nudge you?</h1></div>
              <label className="field">Study reminder (IST)<input type="time" value={p.remind} onChange={(e) => set('remind', e.target.value)} /></label>
              <label className="item" style={{ cursor: 'pointer' }}><input type="checkbox" checked={p.news} onChange={(e) => set('news', e.target.checked)} style={{ width: 20, height: 20 }} /><span>Tell me when the 9:00 AM and 4:00 PM news editions are out</span></label>
              <label className="item" style={{ cursor: 'pointer' }}><input type="checkbox" checked={p.notify} disabled={perm === 'unsupported' || perm === 'denied'} onChange={(e) => set('notify', e.target.checked)} style={{ width: 20, height: 20 }} /><span>Send notifications on this device{perm === 'denied' ? ' (blocked in browser settings)' : perm === 'unsupported' ? ' (not supported in this browser)' : ''}</span></label>
              <p className="notice">Reminders arrive while the app is open or installed on this device. The in-app coach shows the same follow-ups whenever you open it.</p>
            </>}
          </motion.section>
        </AnimatePresence>
        <div className="row">
          <button type="button" className="btn ghost" onClick={() => (step ? setStep(step - 1) : navigate('/'))}>{step ? 'Back' : 'Skip for now'}</button>
          {step < 3 ? <button type="button" className="btn primary big" onClick={() => setStep(step + 1)}>Continue<Icon name="arrow" size={18} /></button>
            : <button type="button" className="btn primary big" onClick={save}>Save my plan<Icon name="check" size={18} /></button>}
        </div>
      </div>
    </div>
  );
}
