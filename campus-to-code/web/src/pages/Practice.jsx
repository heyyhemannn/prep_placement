import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { Chest, Gem, Mascot, PageHero } from '@/components/Illustrations';
import { Item, Stagger } from '@/components/Motion';
import { useProgress } from '@/lib/store';
import { todayIndex, dateLabel } from '@/lib/dates';
import { plan, quizFor, courses, testQuestions } from '@/lib/shared';

// Same quiz builders, record ids and XP rule as the classic edition's practice arena.
const subjectRoute = { Aptitude: 'quant', Reasoning: 'logic', English: 'english' };
const extraTech = [
  { question: 'Which clause filters an aggregate after GROUP BY?', choices: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'], answer: 'HAVING', explanation: 'WHERE filters rows before aggregation. HAVING filters the resulting groups.' },
  { question: 'Which structure preserves FIFO order for BFS?', choices: ['Queue', 'Heap', 'Stack', 'Hash set'], answer: 'Queue', explanation: 'Breadth-first search visits the earliest enqueued vertex first.' },
  { question: 'Which resource is typically shared by threads of one process?', choices: ['Program counter', 'Stack', 'Address space', 'Register values'], answer: 'Address space', explanation: 'Threads have independent execution state and share process memory.' },
  { question: 'What system resolves a hostname to an IP address?', choices: ['DHCP', 'ARP', 'TLS', 'DNS'], answer: 'DNS', explanation: 'DNS supplies address records. DHCP configures a client and ARP maps local IPv4 addresses to link addresses.' },
];
function buildMock(mode) {
  const indices = mode === 'tcs' ? [2, 4, 6, 8, 10, 13, 14, 16] : [0, 1, 3, 5, 7, 9, 11, 12];
  const selected = indices.map((i, j) => quizFor(plan[i])[j % 2]);
  return mode === 'tcs' ? selected : selected.concat(extraTech);
}

const modes = [
  { id: 'daily', title: 'Daily story quest', desc: 'Three questions from today’s plan. No timer. Bonus rounds bring fresh numbers.', icon: 'sparkles', minutes: 0 },
  { id: 'deloitte', title: 'Deloitte-style sprint', desc: '8 aptitude and reasoning questions plus 4 technical ones in 10 minutes.', icon: 'briefcase', minutes: 10 },
  { id: 'tcs', title: 'TCS-style sprint', desc: '8 aptitude and reasoning questions in 8 minutes.', icon: 'clock', minutes: 8 },
];
const subjects = ['Aptitude', 'Reasoning', 'English', 'CN', 'OS', 'DBMS', 'OOPS', 'Java', 'Python', 'C'];

function makeQuiz(mode, round, day) {
  if (mode === 'daily') return quizFor(plan[day], round);
  if (mode.startsWith('course')) return testQuestions(courses[mode.slice(6)], round);
  return buildMock(mode);
}
const recordId = (mode, day) => (mode === 'daily' ? plan[day].date : 'mock-' + mode);
const minutesFor = (mode) => (mode.startsWith('course') ? courses[mode.slice(6)].length : modes.find((m) => m.id === mode)?.minutes || 0);
const clock = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

export default function Practice() {
  const { state, ready, update } = useProgress();
  const day = todayIndex();
  const [run, setRun] = useState(null); // {mode, round, quiz, i, pick, results, deadline, done}
  const [now, setNow] = useState(Date.now());

  const finish = (r) => {
    const results = r.results;
    const score = results.filter((x) => x.correct).length;
    const id = recordId(r.mode, day);
    const before = state.scores[id] || 0;
    update((s) => {
      s.history[Date.now()] = { correct: score, total: r.quiz.length, mode: r.mode };
      const previous = s.scores[id] || 0;
      s.scores[id] = Math.max(previous, score);
      s.xp = (s.xp || 0) + Math.max(0, score - previous) * 10; // Only a new best earns XP, so replays never inflate it.
      const wrong = results.filter((x) => !x.correct);
      s.mistakes ??= {};
      if (wrong.length) s.mistakes[Date.now()] = wrong;
      s.log = [...wrong, ...(s.log || [])].slice(0, 30);
    });
    setRun({ ...r, done: true, previous: before, score });
  };

  useEffect(() => {
    if (!run?.deadline || run.done) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [run?.deadline, run?.done]);
  useEffect(() => { if (run?.deadline && !run.done && now >= run.deadline) finish(run); }, [now]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = (mode, round = 0) => {
    const quiz = makeQuiz(mode, round, day);
    const mins = mode === 'daily' ? 0 : minutesFor(mode);
    setNow(Date.now());
    setRun({ mode, round, quiz, i: 0, pick: null, results: [], deadline: mins ? Date.now() + mins * 60000 : 0, done: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const choose = (choice) => {
    if (!run || run.pick != null) return;
    const item = run.quiz[run.i];
    const correct = choice === item.answer;
    setRun({ ...run, pick: choice, results: [...run.results, { question: item.question, answer: item.answer, explanation: item.explanation, correct, unitId: item.unitId }] });
  };
  const next = () => (run.i + 1 >= run.quiz.length ? finish(run) : setRun({ ...run, i: run.i + 1, pick: null }));

  // Keyboard: 1–4 or A–D answer, Enter continues.
  useEffect(() => {
    if (!run || run.done) return;
    const onKey = (e) => {
      if (e.target.closest('input, textarea')) return;
      const k = e.key.toLowerCase();
      const n = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
      const item = run.quiz[run.i];
      if (n >= 0 && n < item.choices.length && run.pick == null) choose(item.choices[n]);
      if (e.key === 'Enter' && run.pick != null) { e.preventDefault(); next(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const stats = useMemo(() => {
    if (!ready) return { sessions: 0, acc: 0 };
    const h = Object.values(state.history || {});
    const total = h.reduce((n, x) => n + (x.total || 0), 0), right = h.reduce((n, x) => n + (x.correct || 0), 0);
    return { sessions: h.length, acc: total ? Math.round((right / total) * 100) : 0, total };
  }, [ready, state, state?.history]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready) return <div className="page" aria-busy="true" />;

  if (run && !run.done) {
    const item = run.quiz[run.i];
    const ok = run.pick === item.answer;
    const left = run.deadline ? run.deadline - now : 0;
    return (
      <div className="page practice-run">
        <div className="run-head">
          <button type="button" className="btn small" onClick={() => setRun(null)} aria-label="Leave this round"><Icon name="x" size={18} /></button>
          <div className="bar" style={{ flex: 1 }} aria-label={'Question ' + (run.i + 1) + ' of ' + run.quiz.length}><motion.span animate={{ width: ((run.i + (run.pick != null ? 1 : 0)) / run.quiz.length) * 100 + '%' }} /></div>
          <span className="count">{run.i + 1} / {run.quiz.length}</span>
          {run.deadline > 0 && <span className={'timer-chip' + (left < 60000 ? ' low' : '')} role="timer" aria-live="off"><Icon name="clock" size={16} />{clock(left)}</span>}
        </div>
        <AnimatePresence mode="wait">
          <motion.section key={run.i} className="card quiz-card" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>
            <p className="eyebrow">{run.mode === 'daily' ? 'Daily quest · ' + dateLabel(plan[day].date) + (run.round ? ' · Bonus round ' + run.round : '') : run.mode.startsWith('course') ? run.mode.slice(6) + ' assessment' : modes.find((m) => m.id === run.mode).title}</p>
            {item.context && <div className="block example"><h3><Icon name="book" size={16} />Case to analyse</h3><p>{item.context}</p></div>}
            <h2 className="question">{item.question}</h2>
            <div className="choices">
              {item.choices.map((c, k) => {
                const cls = run.pick == null ? '' : c === item.answer ? ' correct' : c === run.pick ? ' incorrect' : '';
                return (
                  <motion.button key={c} type="button" className={'choice' + cls} disabled={run.pick != null} whileTap={{ scale: 0.98 }} animate={run.pick === c && !ok ? { x: [0, -6, 6, -3, 3, 0] } : {}} onClick={() => choose(c)}>
                    <kbd>{String.fromCharCode(65 + k)}</kbd><span>{c}</span>
                  </motion.button>
                );
              })}
            </div>
          </motion.section>
        </AnimatePresence>
        <AnimatePresence>
          {run.pick != null && (
            <motion.div className={'sheet ' + (ok ? 'good' : 'bad')} role="status" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
              <Mascot mood={ok ? 'cheer' : 'oops'} size={70} />
              <div style={{ flex: 1, minWidth: 200, display: 'grid', gap: 6 }}>
                <h2 style={{ fontSize: '1.2rem' }}>{ok ? 'Correct!' : 'Answer: ' + item.answer}</h2>
                <p>{item.explanation}</p>
              </div>
              <button type="button" className="btn primary" onClick={next} autoFocus>{run.i + 1 >= run.quiz.length ? 'See result' : 'Next question'}<Icon name="arrow" size={18} /></button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  if (run?.done) {
    const { score, quiz, results, previous } = run;
    const perfect = score === quiz.length;
    const gained = Math.max(0, score - previous) * 10;
    const missedUnits = run.mode.startsWith('course') ? results.filter((r) => !r.correct && r.unitId) : [];
    const course = run.mode.slice(6);
    return (
      <div className="page">
        <motion.section className="card result-card" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="result-art">{perfect ? <Chest open size={130} /> : <Mascot mood={score >= quiz.length / 2 ? 'cheer' : 'think'} size={120} />}</div>
          <div>
            <p className="eyebrow">Round complete</p>
            <h1>{score} / {quiz.length} correct</h1>
            <p className="muted">{run.deadline && results.length < quiz.length ? 'Time ran out. Unanswered questions count as missed. ' : ''}
              {gained ? <span className="gem-chip"><Gem size={16} />+{gained} XP for a new best</span> : 'XP comes from beating your best score on this round, so replays never inflate it.'}</p>
            <div className="chips" style={{ marginTop: 12 }}>
              <button type="button" className="btn primary" onClick={() => start(run.mode, run.mode === 'daily' ? run.round + 1 : 0)}><Icon name="refresh" size={18} />{run.mode === 'daily' ? 'Bonus round' : 'Try again'}</button>
              <button type="button" className="btn" onClick={() => setRun(null)}>All practice</button>
            </div>
          </div>
        </motion.section>
        <h2 className="section-title">Review every answer</h2>
        <Stagger className="list">
          {quiz.map((q, k) => {
            const r = results[k];
            return (
              <Item key={k} className={'card review-row' + (r?.correct ? ' good' : ' miss')}>
                <span className={'stat-tile ' + (r?.correct ? 'tone-good' : 'tone-gold')} style={{ width: 34, height: 34 }}><Icon name={r?.correct ? 'check' : 'refresh'} size={16} /></span>
                <div><b>{q.question}</b><p className="muted" style={{ marginTop: 4 }}>Answer: <b>{q.answer}</b>. {q.explanation}</p></div>
              </Item>
            );
          })}
        </Stagger>
        {missedUnits.length > 0 && <p style={{ marginTop: 16 }}><Link href={'/learn/' + (subjectRoute[course] || course)} className="btn"><Icon name="book" size={18} />Revisit {course} lessons</Link></p>}
      </div>
    );
  }

  const log = state.log || [];
  return (
    <div className="page">
      <PageHero eyebrow={<><Icon name="pad" size={16} />Timed practice</>} title="Practice arena" art={<Mascot mood="think" size={170} />}>
        <p>Company-style sprints, subject assessments and a daily story quest. Answer, read the method, then beat your best score.</p>
        <div className="chips">
          <span className="pill"><Icon name="bars" size={16} />{stats.sessions} rounds played</span>
          <span className="pill"><Icon name="target" size={16} />{stats.total ? stats.acc + '% accuracy' : 'No answers yet'}</span>
        </div>
      </PageHero>

      <h2 className="section-title">Sprints</h2>
      <Stagger className="dir-grid">
        {modes.map((m) => {
          const id = recordId(m.id, day);
          const best = state.scores[id];
          const size = m.id === 'daily' ? 3 : buildMock(m.id).length;
          return (
            <Item key={m.id} as="button" type="button" className="card dir-card mode-card" onClick={() => start(m.id)}>
              <span className="stat-tile tone-accent"><Icon name={m.icon} /></span>
              <h3>{m.title}</h3>
              <p className="muted">{m.desc}</p>
              <div className="row"><span className="count">{m.minutes ? m.minutes + ' min · ' : ''}{size} questions</span><span className="count">{best != null ? 'Best ' + best + ' / ' + size : 'Not tried'}</span></div>
            </Item>
          );
        })}
      </Stagger>

      <h2 className="section-title">Subject assessments</h2>
      <p className="muted" style={{ marginBottom: 12 }}>One minute per question. Each question comes from a lesson, and misses link back to it.</p>
      <Stagger className="subject-grid">
        {subjects.map((k) => {
          const n = courses[k].length, best = state.scores['mock-course' + k];
          return (
            <Item key={k} as="button" type="button" className="card subject-chip" onClick={() => start('course' + k)}>
              <b>{k}</b>
              <span className="count">{n} Qs · {n} min</span>
              <div className="bar gold"><span style={{ width: ((best || 0) / n) * 100 + '%' }} /></div>
              <span className="count">{best != null ? 'Best ' + best + ' / ' + n : 'Not tried'}</span>
            </Item>
          );
        })}
      </Stagger>

      <h2 className="section-title">Recent mistakes</h2>
      {log.length ? (
        <Stagger className="list">
          {log.slice(0, 8).map((x, k) => (
            <Item key={k} className="card review-row miss">
              <span className="stat-tile tone-gold" style={{ width: 34, height: 34 }}><Icon name="refresh" size={16} /></span>
              <div><b>{x.question}</b><p className="muted" style={{ marginTop: 4 }}>{x.answer ? <>Answer: <b>{x.answer}</b>. </> : null}{x.explanation}</p></div>
            </Item>
          ))}
        </Stagger>
      ) : <div className="card empty-row"><Mascot mood="happy" size={70} /><p className="muted">No mistakes logged yet. Missed questions land here so you can review them before the next sprint.</p></div>}
    </div>
  );
}
