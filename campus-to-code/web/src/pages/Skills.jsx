import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Icon from '@/components/Icon';
import { Burst } from '@/components/Art';
import { Badge, Chest, CourseArt, Mascot, PageHero, Gem } from '@/components/Illustrations';
import { useProgress } from '@/lib/store';
import { actAdd, actIndia, skillCheck, skillCourses, skillDaily, skillLessons, skillMaxLevel, skillQuestions, skillUnlocked, skillOrder } from '@/lib/shared';

const Pips = ({ level }) => (
  <span className="pips" aria-label={'Level ' + level + ' of ' + skillMaxLevel}>
    {Array.from({ length: skillMaxLevel }, (_, i) => <i key={i} className={i < level ? 'lit' : ''} />)}
  </span>
);
// Zig-zag so the path reads like a trail rather than a list.
const offset = (i) => [0, 56, 84, 56, 0, -56, -84, -56][i % 8];

function startRun(skills, id) {
  const today = actIndia(Date.now());
  const daily = id === 'daily';
  const record = skills[daily ? 'daily-' + today : id];
  const level = Math.min(skillMaxLevel, (record?.level || 0) + 1);
  const questions = daily ? skillDaily(today, skills) : skillQuestions(id, today + '|' + (record?.plays || 0), level);
  return { id: daily ? 'daily-' + today : id, title: daily ? 'Daily challenge' : skillLessons[id].title, queue: questions.map((q) => ({ ...q })), total: questions.length, pos: 0, missed: [], retried: [], combo: 0, best: 0, start: Date.now(), level };
}

export default function Skills() {
  const { state, ready, update } = useProgress();
  const [course, setCourse] = useState(skillCourses[0].key);
  const [pick, setPick] = useState('');
  const [run, setRun] = useState(null);
  const { search } = useLocation();

  useEffect(() => {
    // /skills/?lesson=id opens a lesson straight from the Today page.
    const id = new URLSearchParams(search).get('lesson');
    if (id && skillLessons[id]) { setCourse(skillLessons[id].course); setPick(id); }
  }, [search]);

  if (!ready) return <div className="page" aria-busy="true" />;
  if (run) return <Lesson run={run} setRun={setRun} update={update} state={state} />;

  const today = actIndia(Date.now());
  const daily = state.skills['daily-' + today];
  const c = skillCourses.find((x) => x.key === course);
  const open = skillUnlocked(state.skills, course);
  const ids = Object.fromEntries(skillOrder)[course];
  const next = ids.find((id) => open.has(id) && !(state.skills[id]?.level > 0)) || ids.find((id) => (state.skills[id]?.level || 0) < skillMaxLevel);
  const doneCount = ids.filter((id) => state.skills[id]?.level > 0).length;

  return (
    <div className="page">
      <PageHero eyebrow={<><Icon name="zap" size={16} />Skill path</>} title="Learn in five-minute steps" art={<CourseArt course={course} size={200} />}>
        <p>Eight questions per lesson with worked steps. Missed questions come back once. Replay to raise a lesson to gold.</p>
      </PageHero>

      <motion.section className="card row" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ background: 'var(--gold-soft)', borderColor: 'transparent' }}>
        <span style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <motion.span className="stat-tile" style={{ background: 'var(--sun)', color: '#0E1B24' }} animate={daily?.done ? {} : { rotate: [0, -8, 8, 0] }} transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 3 }}><Icon name="trophy" size={24} /></motion.span>
          <span><b style={{ fontSize: '1.1rem' }}>Daily challenge</b><br /><span className="muted">{daily?.done ? 'Done today · best ' + daily.best + '% · new one tomorrow' : '10 mixed questions from the lessons you have opened · +10 XP'}</span></span>
        </span>
        <button type="button" className={'btn ' + (daily?.done ? '' : 'primary')} onClick={() => setRun(startRun(state.skills, 'daily'))}>{daily?.done ? 'Practise again' : 'Take the challenge'}</button>
      </motion.section>

      <div className="course-tabs" role="tablist" aria-label="Courses">
        {skillCourses.map((x) => {
          const on = x.key === course;
          const list = Object.fromEntries(skillOrder)[x.key];
          const n = list.filter((id) => state.skills[id]?.level > 0).length;
          return (
            <button key={x.key} type="button" role="tab" aria-selected={on} className="course-tab" onClick={() => { setCourse(x.key); setPick(''); }}>
              {on && <motion.span layoutId="course-bg" className="tab-bg" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
              <strong>{x.title}</strong><span style={{ fontSize: '.82rem' }}>{n} / {list.length} lessons</span>
            </button>
          );
        })}
      </div>

      <p className="muted" role="status">{c.blurb} {doneCount} of {ids.length} lessons finished.</p>

      {c.units.map((u, ui) => (
        <section key={u.title} className="unit" aria-label={'Unit ' + (ui + 1) + ': ' + u.title}>
          <div className="unit-head"><div><p className="eyebrow">Unit {ui + 1} · {u.lessons.filter((l) => state.skills[l.id]?.level > 0).length}/{u.lessons.length} done</p><h2 style={{ fontSize: '1.25rem' }}>{u.title}</h2></div><span className="unit-art hide-phone"><CourseArt course={course} size={120} /></span></div>
          <ol className="path">
            {u.lessons.map((l, li) => {
              const level = state.skills[l.id]?.level || 0;
              const unlocked = open.has(l.id);
              const isNext = l.id === next;
              const cls = 'node' + (level >= skillMaxLevel ? ' gold' : level > 0 ? ' done' : isNext ? ' current' : '');
              return (
                <li key={l.id} className="node-wrap" style={{ transform: 'translateX(' + offset(ui * 4 + li) + 'px)' }}>
                  <motion.button type="button" className={cls} disabled={!unlocked} aria-expanded={pick === l.id}
                    aria-label={l.title + (unlocked ? ', level ' + level + ' of ' + skillMaxLevel : ', locked: finish the lesson before it')}
                    onClick={() => setPick(pick === l.id ? '' : l.id)} whileHover={unlocked ? { scale: 1.06 } : {}} whileTap={unlocked ? { scale: 0.94 } : {}}
                    animate={isNext ? { y: [0, -5, 0] } : {}} transition={isNext ? { duration: 1.8, repeat: Infinity, ease: 'easeInOut' } : {}}>
                    <Icon name={!unlocked ? 'lock' : level >= skillMaxLevel ? 'trophy' : level > 0 ? 'check' : 'star'} size={28} strokeWidth={2.4} />
                  </motion.button>
                  {isNext && <span className="node-mascot"><Mascot mood="wave" size={78} /></span>}
                  <span className="node-name">{l.title}</span>
                  {level > 0 && <Pips level={level} />}
                  <AnimatePresence>
                    {pick === l.id && (
                      <motion.div className="pop" initial={{ opacity: 0, scale: 0.92, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} style={{ transform: 'translateX(' + -offset(ui * 4 + li) + 'px)' }}>
                        <b>{l.title}</b>
                        <p className="muted" style={{ fontSize: '.9rem' }}>{l.rule}</p>
                        <p style={{ fontSize: '.85rem' }}>{level >= skillMaxLevel ? 'Gold · practise any time (no extra XP)' : 'Level ' + (level + 1) + ' of ' + skillMaxLevel + ' · +10 XP'}{state.skills[l.id]?.best != null ? ' · best ' + state.skills[l.id].best + '%' : ''}</p>
                        <button type="button" className="btn primary" onClick={() => setRun(startRun(state.skills, l.id))}>{level ? 'Practise · 8 questions' : 'Start · 8 questions'}<Icon name="arrow" size={18} /></button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
            <li className="path-end">
              {(() => { const unitDone = u.lessons.every((l) => state.skills[l.id]?.level > 0); return <><motion.div whileHover={{ scale: 1.05 }}><Chest open={unitDone} size={92} /></motion.div><span className="muted" style={{ fontSize: '.85rem', fontWeight: 700 }}>{unitDone ? 'Unit complete' : 'Finish the unit to open'}</span></>; })()}
            </li>
          </ol>
        </section>
      ))}
      <section className="card" style={{ display: 'grid', justifyItems: 'center', gap: 8, textAlign: 'center' }}>
        <Badge icon="trophy" tier={ids.every((id) => (state.skills[id]?.level || 0) >= skillMaxLevel) ? 'gold' : 'teal'} won={doneCount === ids.length} size={96} />
        <b>{c.title} trophy</b>
        <span className="muted" style={{ fontSize: '.9rem' }}>{doneCount === ids.length ? 'Every lesson finished. Raise them all to gold for the gold trophy.' : (ids.length - doneCount) + ' lessons to go'}</span>
      </section>
    </div>
  );
}

function Lesson({ run, setRun, update, state }) {
  const [choice, setChoice] = useState(null);
  const [order, setOrder] = useState([]);
  const [checked, setChecked] = useState(null); // null | {ok}
  const [result, setResult] = useState(null);
  const q = run.queue[run.pos];
  const progress = result ? 1 : run.pos / run.queue.length;

  const response = q?.kind === 'order' ? order.map((i) => q.tiles[i]) : choice;
  const canCheck = q && !checked && (q.kind === 'order' ? order.length > 0 : choice != null);

  function check() {
    if (!canCheck) return;
    const ok = skillCheck(q, response);
    const r = { ...run };
    if (ok) { r.combo++; r.best = Math.max(r.best, r.combo); }
    else {
      r.combo = 0;
      if (!r.missed.includes(q.id)) r.missed = [...r.missed, q.id];
      if (!r.retried.includes(q.id)) { r.retried = [...r.retried, q.id]; r.queue = [...r.queue, { ...q }]; }
    }
    setRun(r);
    setChecked({ ok });
  }

  function next() {
    const r = { ...run, pos: run.pos + 1 };
    setChoice(null); setOrder([]); setChecked(null);
    if (r.pos < r.queue.length) { setRun(r); return; }
    // Finish: same records and XP rules as the classic edition, so replays never pay twice.
    const acc = Math.round(((r.total - r.missed.length) / r.total) * 100);
    let xp = 0;
    update((s) => {
      const old = s.skills[r.id];
      if (r.id.startsWith('daily-')) { xp = old?.done ? 0 : 10; s.skills[r.id] = { done: true, best: Math.max(acc, old?.best || 0), at: Date.now() }; }
      else { const level = Math.min(skillMaxLevel, (old?.level || 0) + 1); xp = (level - (old?.level || 0)) * 10; s.skills[r.id] = { level, best: Math.max(acc, old?.best || 0), plays: (old?.plays || 0) + 1, at: Date.now() }; }
      actAdd(s, r.id.startsWith('daily-') ? 'daily' : 'skill', r.id, r.title + ' · ' + acc + '% first try', { acc });
    });
    setRun(r);
    setResult({ acc, xp, secs: Math.round((Date.now() - r.start) / 1000) });
  }

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input,textarea')) return;
      if (e.key === 'Enter') { e.preventDefault(); checked ? next() : check(); }
      if (!checked && q?.kind !== 'order' && /^[1-4]$/.test(e.key) && q?.choices?.[e.key - 1] != null) setChoice(q.choices[e.key - 1]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (result) {
    const record = state.skills[run.id];
    return (
      <div className="page"><div className="lesson" style={{ position: 'relative' }}>
        <Burst />
        <motion.section className="card" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }} style={{ display: 'grid', gap: 16, textAlign: 'center', justifyItems: 'center' }}>
          <motion.div initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', delay: 0.1 }}><Mascot mood={result.acc >= 60 ? 'cheer' : 'happy'} size={140} /></motion.div>
          <h1 style={{ fontSize: '2rem' }}>{result.acc >= 80 ? 'Lesson complete!' : 'Lesson finished'}</h1>
          <p className="muted">{run.title}{!run.id.startsWith('daily-') && record ? ' · level ' + record.level + ' of ' + skillMaxLevel : ''}</p>
          <div className="result-stats" style={{ width: '100%' }}>
            <div><b>{result.acc}%</b><span className="muted">first try</span></div>
            <div><b style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Gem size={22} />+{result.xp}</b><span className="muted">XP earned</span></div>
            <div><b>{run.best}</b><span className="muted">best combo</span></div>
            <div><b>{Math.floor(result.secs / 60)}:{String(result.secs % 60).padStart(2, '0')}</b><span className="muted">time</span></div>
          </div>
          {result.xp === 0 && <p className="muted" style={{ fontSize: '.9rem' }}>{run.id.startsWith('daily-') ? 'Today’s challenge XP was already earned.' : 'This lesson is already gold, so practice earns no extra XP.'}</p>}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" className="btn primary big" onClick={() => setRun(null)} autoFocus>Continue path</button>
            <button type="button" className="btn big" onClick={() => setRun(startRun(state.skills, run.id.startsWith('daily-') ? 'daily' : run.id))}>Practise again</button>
          </div>
        </motion.section>
      </div></div>
    );
  }

  const remaining = q.kind === 'order' ? q.tiles.map((t, i) => i).filter((i) => !order.includes(i)) : [];
  return (
    <div className="page">
      <div className="lesson">
        <div className="lesson-top">
          <button type="button" className="btn ghost small" onClick={() => setRun(null)} aria-label="Quit lesson"><Icon name="x" /></button>
          <div className="bar" role="progressbar" aria-label="Lesson progress" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}><motion.span animate={{ width: progress * 100 + '%' }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} /></div>
          <AnimatePresence>{run.combo >= 2 && <motion.span key={run.combo} className="combo" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}><Icon name="flame" size={18} />{run.combo}</motion.span>}</AnimatePresence>
        </div>
        <AnimatePresence mode="wait">
          <motion.section key={run.pos} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.25 }} style={{ display: 'grid', gap: 18 }}>
            <p className="eyebrow">{q.topic}{run.retried.includes(q.id) && run.pos >= run.total ? ' · second try' : ''}</p>
            {q.context && <p className="card" style={{ whiteSpace: 'pre-line' }}>{q.context}</p>}
            <h1 className="prompt">{q.prompt}</h1>
            {q.kind === 'order' ? (
              <>
                <div className="tiles" aria-label="Your answer">
                  {order.length ? order.map((ti, k) => <motion.button layout key={ti} type="button" className="tile" disabled={!!checked} onClick={() => setOrder(order.filter((_, j) => j !== k))}>{q.tiles[ti]}</motion.button>) : <span className="muted">Tap the tiles below in order</span>}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {remaining.map((ti) => <motion.button layout key={ti} type="button" className="tile" disabled={!!checked} onClick={() => setOrder([...order, ti])}>{q.tiles[ti]}</motion.button>)}
                </div>
              </>
            ) : (
              <div className="choices">
                {q.choices.map((c, k) => {
                  const state2 = checked ? (c === q.answer ? ' correct' : c === choice ? ' incorrect' : '') : '';
                  return (
                    <motion.button key={c} type="button" className={'choice' + state2} aria-pressed={choice === c} disabled={!!checked} onClick={() => setChoice(c)} whileTap={{ scale: 0.97 }}
                      animate={checked && c === choice && !checked.ok ? { x: [0, -8, 8, -5, 5, 0] } : {}}>
                      <kbd>{k + 1}</kbd><span>{c}</span>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </motion.section>
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {checked ? (
            <motion.section key="sheet" className={'sheet ' + (checked.ok ? 'good' : 'bad')} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><Mascot mood={checked.ok ? 'cheer' : 'oops'} size={64} /><h2>{checked.ok ? ['Nice!', 'Correct!', 'Spot on!'][run.pos % 3] : 'Not quite'}</h2></div>
              {!checked.ok && <p><b>Answer:</b> {q.answer}</p>}
              <div className="explain">
                <div><h3>How to solve it</h3><ol>{(q.steps || []).map((s) => <li key={s}>{s}</li>)}</ol></div>
                <div>{q.tip && <><h3>Shortcut</h3><p>{q.tip}</p></>}{q.example && <><h3 style={{ marginTop: 10 }}>Example</h3><p>{q.example}</p></>}</div>
              </div>
              <div><button type="button" className="btn primary big" onClick={next} autoFocus>{run.pos + 1 >= run.queue.length ? 'Finish lesson' : 'Continue'}<Icon name="arrow" size={18} /></button></div>
            </motion.section>
          ) : (
            <motion.div key="check" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="row">
              <span className="muted" style={{ fontSize: '.85rem' }}>Rule: {q.rule}</span>
              <button type="button" className="btn primary big" disabled={!canCheck} onClick={check}>Check</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
