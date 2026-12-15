import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { Chest, Mascot } from '@/components/Illustrations';
import { Code } from '@/components/Study';
import { useProgress } from '@/lib/store';
import { stamp } from '@/lib/dates';
import { loadProblem, problemIndex, topicTitle } from '@/lib/content';
import { loadDrills, tally } from '@/lib/drills';
import { examById, pick, sectionPool, shuffle, SOURCES_URL } from '@/lib/exams';
import { actAdd } from '@/lib/shared';
import { Solve } from './Problem';

const LEVELS = ['easy', 'medium', 'hard'];
const fmt = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

// Exam-style mock: each section has its own timer and locks when submitted or when time runs out.
export default function ExamMock() {
  const { id, part = 'all' } = useParams();
  const exam = examById[id];
  const { state, update } = useProgress();
  const [adaptive, setAdaptive] = useState(!!exam?.adaptive);
  const [run, setRun] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  if (!exam) return <div className="page"><p className="card">Unknown exam. <Link href="/exams">All exam tracks</Link></p></div>;
  const parts = exam.parts.filter((p) => part === 'all' || p.id === part);
  const sections = parts.flatMap((p) => p.sections.map((s) => ({ ...s, part: p.id, partTitle: p.title })));
  const minutes = sections.reduce((n, s) => n + s.minutes, 0);

  const start = async () => {
    setLoading(true); setError('');
    try {
      const drills = await loadDrills();
      const built = [];
      for (const s of sections) {
        if (s.kind === 'coding') {
          // TCS Advanced: medium + hard; Deloitte: easy + medium. Exam-style problems first.
          const wantLevels = s.part === 'tcs-advanced' ? ['medium', 'hard', 'hard'] : ['easy', 'medium', 'medium'];
          const chosen = [];
          for (const lvl of wantLevels.slice(0, s.questions)) {
            const options = problemIndex.filter((p) => p.difficulty === lvl && !chosen.includes(p.id));
            const exam = options.filter((p) => p.file.includes('exam-style'));
            chosen.push(shuffle(exam.length ? exam : options)[0]?.id);
          }
          const problems = await Promise.all(chosen.filter(Boolean).map(loadProblem));
          built.push({ ...s, problems, items: [] });
          continue;
        }
        const pool = sectionPool(drills, s, s.part);
        if (pool.length < 5) throw Error('The question bank for ' + s.title + ' is still being added. Try again after the next update.');
        if (adaptive) built.push({ ...s, pool, items: [{ q: pool.find((d) => d.level === 'medium') || pool[0], level: 'medium' }], used: new Set() });
        else built.push({ ...s, items: pick(pool, s.questions).map((q) => ({ q })) });
      }
      setRun({ sections: built, at: 0, q: 0, started: Date.now(), sectionStart: Date.now(), shownAt: Date.now(), adaptive });
      window.scrollTo({ top: 0 });
    } catch (e) { setError(e.message); }
    setLoading(false);
  };

  const finish = (r) => {
    const secs = r.sections.map((s) => {
      if (s.kind === 'coding') {
        const solved = s.problems.filter((p) => (state.solved?.[p.id]?.at || 0) >= r.started && state.solved[p.id].status === 'solved').length;
        return { id: s.id, name: s.title, right: solved, wrong: s.problems.length - solved, skipped: 0, total: s.problems.length, seconds: s.spent || 0, coding: true };
      }
      const right = s.items.filter((it) => it.pick != null && it.pick === it.q.answer).length;
      const wrong = s.items.filter((it) => it.pick != null && it.pick !== it.q.answer).length;
      return { id: s.id, name: s.title, right, wrong, skipped: s.questions - right - wrong, total: s.questions, seconds: s.spent || 0 };
    });
    const items = r.sections.flatMap((s) => s.items);
    const topics = tally(items);
    const weak = Object.entries(topics).filter(([, [a, b]]) => b > 0 && a / b < 0.6).sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1]).map(([k]) => k).slice(0, 6);
    const rec = { kind: exam.id, part, title: exam.title + (part === 'all' ? ' full mock' : ' · ' + parts[0].title), sections: secs, score: secs.reduce((n, s) => n + s.right, 0), total: secs.reduce((n, s) => n + s.total, 0), negative: false, seconds: Math.round((Date.now() - r.started) / 1000), weak, topics, adaptive: r.adaptive };
    update((s) => { s.mockRuns ??= {}; s.mockRuns[Date.now()] = rec; actAdd(s, 'mock', exam.id + '-' + Date.now(), rec.title, { score: rec.score }); });
    setRun(null); setResult({ ...rec, review: r.sections });
    window.scrollTo({ top: 0 });
  };

  if (run) return <Runner run={run} setRun={setRun} onFinish={finish} exam={exam} />;
  if (result) return <ExamResult r={result} exam={exam} onDone={() => setResult(null)} />;
  return (
    <div className="page">
      <p><Link href={'/exams/' + exam.id} className="muted">← {exam.title} readiness</Link></p>
      <section className="card exam-setup">
        <p className="eyebrow">{exam.title} · {part === 'all' ? 'Full-length mock' : parts[0].title + ' only'}</p>
        <h1 style={{ fontSize: '1.6rem' }}>{sections.length} sections · {minutes} minutes</h1>
        <div className="table-wrap"><table className="cmp-table" style={{ minWidth: 0 }}>
          <thead><tr><th scope="col">Section</th><th scope="col">Questions</th><th scope="col">Time</th></tr></thead>
          <tbody>{sections.map((s) => <tr key={s.part + s.id}><th scope="row">{s.title}{s.confidence !== 'high' && <span className="count"> · pattern {s.confidence} confidence</span>}</th><td>{s.questions}{s.kind === 'coding' ? ' problems' : ''}</td><td>{s.minutes} min</td></tr>)}</tbody>
        </table></div>
        <ul className="rules">
          <li>Each section has its own timer. When you submit a section, or its time ends, it locks and the next one starts.</li>
          <li>{exam.negativeMarking ? 'Wrong answers cost marks.' : 'No negative marking: answer every question.'}</li>
          <li>Use <b>Mark for review</b> to flag a question; the palette shows answered, marked and skipped questions.</li>
          <li>Coding sections use the same judge as Problems. Python and JavaScript run in your browser; C, C++ and Java use Judge0.</li>
        </ul>
        <label className="check-row"><input type="checkbox" checked={adaptive} onChange={(e) => setAdaptive(e.target.checked)} /><span>Adaptive difficulty: a right answer brings a harder question, a wrong one an easier question. Questions are then answered in order. {exam.adaptive ? '' : '(Not confirmed for this exam.)'}</span></label>
        {error && <p className="notice" role="status">{error}</p>}
        <div className="chips"><button type="button" className="btn primary" disabled={loading} onClick={start}><Icon name="play" size={18} />{loading ? 'Preparing…' : 'Start mock'}</button><a className="btn small" href={SOURCES_URL} target="_blank" rel="noopener noreferrer">Pattern sources<Icon name="external" size={14} /></a></div>
      </section>
    </div>
  );
}

function useNow() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t); }, []);
  return now;
}

function Runner({ run, setRun, onFinish, exam }) {
  const now = useNow();
  const [confirm, setConfirm] = useState(false);
  const sec = run.sections[run.at];
  const remaining = run.sectionStart + sec.minutes * 60000 - now;
  const finishing = useRef(false);

  // Time spent on the visible question is added when you leave it.
  const leave = (r) => {
    const s = r.sections[r.at];
    if (s.kind === 'coding') return r;
    const items = s.items.slice();
    const it = items[r.q];
    if (it) items[r.q] = { ...it, seconds: (it.seconds || 0) + (Date.now() - r.shownAt) / 1000, visited: true };
    const sections = r.sections.slice(); sections[r.at] = { ...s, items };
    return { ...r, sections, shownAt: Date.now() };
  };
  const nextSection = (r) => {
    r = leave(r);
    const sections = r.sections.slice();
    sections[r.at] = { ...sections[r.at], spent: Math.round((Math.min(Date.now(), r.sectionStart + sections[r.at].minutes * 60000) - r.sectionStart) / 1000), locked: true };
    if (r.at + 1 >= sections.length) { if (!finishing.current) { finishing.current = true; onFinish({ ...r, sections }); } return; }
    setRun({ ...r, sections, at: r.at + 1, q: 0, sectionStart: Date.now(), shownAt: Date.now() });
    window.scrollTo({ top: 0 });
  };
  useEffect(() => {
    if (remaining <= 0 && !finishing.current) nextSection(run);
  }, [remaining <= 0, run.at]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (n) => setRun((r) => ({ ...leave(r), q: n }));
  const answer = (j) => setRun((r) => {
    const s = r.sections[r.at]; const items = s.items.slice();
    items[r.q] = { ...items[r.q], pick: j };
    const sections = r.sections.slice(); sections[r.at] = { ...s, items };
    return { ...r, sections };
  });
  const mark = () => setRun((r) => {
    const s = r.sections[r.at]; const items = s.items.slice();
    items[r.q] = { ...items[r.q], marked: !items[r.q].marked };
    const sections = r.sections.slice(); sections[r.at] = { ...s, items };
    return { ...r, sections };
  });
  // Adaptive: after answering, draw the next question one level up (right) or down (wrong or skipped).
  const adaptiveNext = () => setRun((r) => {
    r = leave(r);
    const s = r.sections[r.at];
    const cur = s.items[r.q];
    if (s.items.length >= s.questions) return r;
    const used = new Set(s.items.map((it) => it.q));
    const lvl = LEVELS.indexOf(cur.level);
    const target = LEVELS[Math.max(0, Math.min(2, lvl + (cur.pick != null && cur.pick === cur.q.answer ? 1 : -1)))];
    const order = [target, ...LEVELS.filter((l) => l !== target)];
    let q = null;
    for (const l of order) { q = shuffle(s.pool.filter((d) => d.level === l && !used.has(d)))[0]; if (q) break; }
    if (!q) return r;
    const sections = r.sections.slice(); sections[r.at] = { ...s, items: [...s.items, { q, level: q.level }] };
    return { ...r, sections, q: r.q + 1 };
  });

  const header = (
    <div className="run-head exam-head">
      <span className="eyebrow" style={{ flex: 1 }}>{exam.title} · {sec.partTitle} · {sec.title} ({run.at + 1}/{run.sections.length})</span>
      <span className={'timer-chip' + (remaining < 120000 ? ' low' : '')} role="timer" aria-label="Time left in this section"><Icon name="clock" size={16} />{fmt(remaining)}</span>
      {confirm ? (
        <span className="chips"><button type="button" className="btn small primary" onClick={() => { setConfirm(false); nextSection(run); }}>Submit section</button><button type="button" className="btn small" onClick={() => setConfirm(false)}>Keep going</button></span>
      ) : <button type="button" className="btn small" onClick={() => setConfirm(true)}>{run.at + 1 === run.sections.length ? 'Finish test' : 'Submit section'}</button>}
    </div>
  );

  if (sec.kind === 'coding') {
    return (
      <div className="page">
        {header}
        <div className="filters" style={{ marginBottom: 12 }}>{sec.problems.map((p, k) => <button key={p.id} type="button" className="filter" aria-pressed={run.q === k} onClick={() => setRun((r) => ({ ...r, q: k }))}>Problem {k + 1} · {p.difficulty}</button>)}</div>
        {sec.problems[run.q] && <Solve key={sec.problems[run.q].id} p={sec.problems[run.q]} embedded />}
      </div>
    );
  }

  const it = sec.items[run.q];
  const answered = sec.items.filter((x) => x.pick != null).length;
  return (
    <div className="page practice-run">
      {header}
      <div className="exam-grid">
        <motion.section key={run.at + '-' + run.q} className="card quiz-card" initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }}>
          <p className="eyebrow">Question {run.q + 1} of {sec.questions}{run.adaptive ? ' · ' + it.q.level : ''}</p>
          {it.q.passage && <div className="passage" tabIndex={0} aria-label="Passage">{it.q.passage}</div>}
          <h2 className="question" style={{ whiteSpace: 'pre-wrap' }}>{it.q.q}</h2>
          {it.q.code && <Code>{it.q.code}</Code>}
          <div className="choices">
            {it.q.options.map((o, j) => <button key={j} type="button" className="choice" aria-pressed={it.pick === j} onClick={() => answer(j)}><kbd>{String.fromCharCode(65 + j)}</kbd><span style={{ whiteSpace: 'pre-wrap' }}>{String(o)}</span></button>)}
          </div>
          <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
            {!run.adaptive && <button type="button" className="btn small" disabled={run.q === 0} onClick={() => go(run.q - 1)}>← Previous</button>}
            {!run.adaptive && <button type="button" className={'btn small' + (it.marked ? ' marked' : '')} aria-pressed={!!it.marked} onClick={mark}><Icon name="star" size={14} />{it.marked ? 'Marked' : 'Mark for review'}</button>}
            {it.pick != null && !run.adaptive && <button type="button" className="btn small" onClick={() => answer(null)}>Clear</button>}
            {run.adaptive
              ? (sec.items.length < sec.questions ? <button type="button" className="btn small primary" onClick={adaptiveNext}>Save & next →</button> : <button type="button" className="btn small primary" onClick={() => setConfirm(true)}>Done with section</button>)
              : (run.q < sec.items.length - 1 ? <button type="button" className="btn small primary" onClick={() => go(run.q + 1)}>Save & next →</button> : <button type="button" className="btn small primary" onClick={() => setConfirm(true)}>Done with section</button>)}
          </div>
        </motion.section>
        {!run.adaptive && (
          <aside className="card palette-card" aria-label="Question palette">
            <p className="count">{answered} answered · {sec.items.filter((x) => x.marked).length} marked · {sec.items.length - answered} left</p>
            <div className="palette">
              {sec.items.map((x, n) => <button key={n} type="button" className={'pal' + (x.pick != null ? ' done' : x.visited ? ' seen' : '') + (x.marked ? ' flag' : '') + (n === run.q ? ' here' : '')} onClick={() => go(n)} aria-label={'Question ' + (n + 1) + (x.pick != null ? ', answered' : '') + (x.marked ? ', marked for review' : '')}>{n + 1}</button>)}
            </div>
            <div className="legend count"><span><i className="pal done" />Answered</span><span><i className="pal seen" />Not answered</span><span><i className="pal flag" />Marked</span></div>
          </aside>
        )}
      </div>
    </div>
  );
}

function ExamResult({ r, exam, onDone }) {
  const { update } = useProgress();
  const [planned, setPlanned] = useState(false);
  const mcq = r.sections.filter((s) => !s.coding);
  const right = mcq.reduce((n, s) => n + s.right, 0), attempted = mcq.reduce((n, s) => n + s.right + s.wrong, 0);
  const acc = attempted ? Math.round((right / attempted) * 100) : 0;
  const plan = () => {
    const today = stamp();
    update((s) => { s.topicReviews ??= {}; r.weak.forEach((k, n) => { const old = s.topicReviews[k]; s.topicReviews[k] = { stage: Math.max(1, Math.min(old?.stage || 1, 4)), due: today + n, at: Date.now() }; }); });
    setPlanned(true);
  };
  const review = useMemo(() => r.review.filter((s) => s.kind !== 'coding').flatMap((s) => s.items.map((it) => ({ ...it, section: s.title }))), [r]);
  return (
    <div className="page">
      <motion.section className="card result-card" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
        <div className="result-art">{r.score >= r.total * 0.75 ? <Chest open size={130} /> : <Mascot mood={r.score >= r.total * 0.5 ? 'cheer' : 'think'} size={120} />}</div>
        <div>
          <p className="eyebrow">{r.title} complete</p>
          <h1>{r.score} / {r.total}</h1>
          <p className="muted">Accuracy {acc}% on attempted questions · {fmt(r.seconds * 1000)} used{r.adaptive ? ' · adaptive' : ''}</p>
        </div>
      </motion.section>
      <h2 className="section-title">Sections</h2>
      <div className="dir-grid">
        {r.sections.map((s) => {
          const target = exam.parts.flatMap((p) => p.sections).find((x) => x.id === s.id);
          const per = s.coding ? null : Math.round(s.seconds / Math.max(1, s.right + s.wrong));
          return (
            <div key={s.id} className="card" style={{ display: 'grid', gap: 8 }}>
              <b>{s.name}</b>
              <div className="bar"><span style={{ width: (s.right / s.total) * 100 + '%' }} /></div>
              <span className="count">{s.coding ? s.right + ' of ' + s.total + ' solved' : s.right + ' right · ' + s.wrong + ' wrong · ' + s.skipped + ' skipped'}</span>
              {per != null && target && <span className="count">{per}s per attempted question · exam pace {Math.round((target.minutes * 60) / target.questions)}s</span>}
            </div>
          );
        })}
      </div>
      {r.weak.length > 0 && (
        <section className="card" style={{ display: 'grid', gap: 10, marginTop: 20 }}>
          <h2 style={{ fontSize: '1.15rem' }}>Revision plan from this mock</h2>
          <ol className="plan-list">{r.weak.map((k, n) => <li key={k}><Link href={'/m/' + k.replace(':', '/')}>{topicTitle(k)}</Link> <span className="count">· {n === 0 ? 'today' : n === 1 ? 'tomorrow' : 'in ' + n + ' days'}</span></li>)}</ol>
          <button type="button" className="btn primary" disabled={planned} onClick={plan} style={{ justifySelf: 'start' }}>{planned ? 'Added to your reviews ✓' : 'Add this plan to my reviews'}</button>
        </section>
      )}
      <h2 className="section-title">Answer review</h2>
      <div className="list">
        {review.map((it, n) => (
          <details key={n} className={'card review-row ' + (it.pick === it.q.answer ? 'good' : 'miss')}>
            <summary><b>{it.section} · Q{n + 1}.</b> {it.q.q.slice(0, 120)}{it.q.q.length > 120 ? '…' : ''} <span className="count">· {it.pick == null ? 'skipped' : it.pick === it.q.answer ? 'right' : 'wrong'}</span></summary>
            {it.q.code && <Code>{it.q.code}</Code>}
            <p className="muted" style={{ marginTop: 6 }}>{it.pick != null && it.pick !== it.q.answer ? 'You chose ' + String(it.q.options[it.pick]) + '. ' : ''}Answer: <b>{String(it.q.options[it.q.answer])}</b>. {it.q.why}</p>
          </details>
        ))}
      </div>
      <p style={{ marginTop: 20 }} className="chips"><button type="button" className="btn" onClick={onDone}>Back</button><Link href={'/exams/' + exam.id} className="btn primary">Readiness dashboard</Link></p>
    </div>
  );
}
