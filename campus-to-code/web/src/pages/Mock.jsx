import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { Chest, Mascot, PageHero } from '@/components/Illustrations';
import { Item, Stagger } from '@/components/Motion';
import { useProgress } from '@/lib/store';
import { stamp } from '@/lib/dates';
import { loadModule, loadProblem, moduleById, problemIndex, topicTitle } from '@/lib/content';
import { actAdd } from '@/lib/shared';
import { Solve } from './Problem';

// Each kind draws MCQs from the syllabus modules; sections are scored separately.
const KINDS = {
  aptitude: { title: 'Aptitude mock', desc: 'Quant, logical reasoning and verbal, like TCS NQT / Infosys / Accenture rounds.', icon: 'percent',
    sections: [{ name: 'Quantitative', from: [['aptitude']] }, { name: 'Logical', from: [['reasoning-verbal', ['Logical reasoning', 'Analytical puzzles']]] }, { name: 'Verbal', from: [['reasoning-verbal', ['Grammar', 'Vocabulary & reading', 'Writing']]] }] },
  technical: { title: 'Technical MCQ mock', desc: 'OS, DBMS, networks, OOP and languages, like the technical section of campus tests.', icon: 'layers',
    sections: [{ name: 'Core CS', from: [['os-dbms'], ['networks-coa']] }, { name: 'Programming', from: [['programming'], ['c-cpp'], ['java-python']] }, { name: 'DSA & design', from: [['dsa'], ['engineering']] }] },
  coding: { title: 'Coding mock', desc: 'Three problems (easy, medium, hard) against the clock, judged on hidden tests.', icon: 'code' },
};
const SIZES = [{ id: 'short', label: 'Quick · 15 Q · 15 min', per: 5, min: 15 }, { id: 'standard', label: 'Standard · 30 Q · 30 min', per: 10, min: 30 }, { id: 'full', label: 'Full · 60 Q · 60 min', per: 20, min: 60 }];
const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const fmt = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

async function buildMcqMock(kind, size) {
  const k = KINDS[kind], sz = SIZES.find((s) => s.id === size);
  const sections = [];
  for (const sec of k.sections) {
    const pool = [];
    for (const [mid, only] of sec.from) {
      if (!moduleById[mid]) continue;
      const m = await loadModule(mid);
      for (const t of m.topics) if ((!only || only.includes(t.section)) && !/interpretation|reading-comprehension/.test(t.id)) for (const q of t.practice) if (q.type === 'mcq' && !/passage|worked example|diagram above/i.test(q.q)) pool.push({ ...q, topic: mid + ':' + t.id });
    }
    if (pool.length) sections.push({ name: sec.name, qs: shuffle(pool).slice(0, sz.per) });
  }
  return { kind, size, sections, minutes: sz.min };
}

export default function Mock() {
  const { state, ready, update } = useProgress();
  const [neg, setNeg] = useState(true);
  const [size, setSize] = useState('standard');
  const [run, setRun] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState('');
  if (!ready) return <div className="page" aria-busy="true" />;

  const start = async (kind) => {
    setLoading(kind); setResult(null);
    try {
      if (kind === 'coding') {
        const pick = (d) => shuffle(problemIndex.filter((p) => p.difficulty === d))[0];
        const ps = await Promise.all(['easy', 'medium', 'hard'].map(pick).filter(Boolean).map((p) => loadProblem(p.id)));
        setRun({ kind, problems: ps, started: Date.now(), deadline: Date.now() + 90 * 60000, minutes: 90 });
      } else {
        const m = await buildMcqMock(kind, size);
        setRun({ ...m, neg, answers: {}, at: [0, 0], started: Date.now(), deadline: Date.now() + m.minutes * 60000 });
      }
    } finally { setLoading(''); }
    window.scrollTo({ top: 0 });
  };

  const finishMcq = (r) => {
    const secs = r.sections.map((s, si) => {
      let right = 0, wrong = 0, skipped = 0;
      s.qs.forEach((q, qi) => { const a = r.answers[si + '-' + qi]; if (a == null) skipped++; else if (a === q.answer) right++; else wrong++; });
      return { name: s.name, right, wrong, skipped, total: s.qs.length };
    });
    const weakCount = {};
    r.sections.forEach((s, si) => s.qs.forEach((q, qi) => { const a = r.answers[si + '-' + qi]; if (a != null && a !== q.answer) weakCount[q.topic] = (weakCount[q.topic] || 0) + 1; }));
    const weak = Object.entries(weakCount).sort((a, b) => b[1] - a[1]).map(([t]) => t).slice(0, 6);
    const right = secs.reduce((n, s) => n + s.right, 0), wrong = secs.reduce((n, s) => n + s.wrong, 0);
    const score = right - (r.neg ? wrong * 0.25 : 0);
    const seconds = Math.round((Math.min(Date.now(), r.deadline) - r.started) / 1000);
    const rec = { kind: r.kind, size: r.size, sections: secs, score, negative: r.neg, seconds, weak, total: secs.reduce((n, s) => n + s.total, 0) };
    update((s) => { s.mockRuns ??= {}; s.mockRuns[Date.now()] = rec; actAdd(s, 'mock', r.kind + '-' + Date.now(), KINDS[r.kind].title, { score }); });
    setRun(null); setResult({ ...rec, review: r });
  };
  const finishCoding = (r) => {
    const solvedNow = r.problems.filter((p) => (state.solved?.[p.id]?.at || 0) >= r.started && state.solved[p.id].status === 'solved');
    const rec = { kind: 'coding', sections: r.problems.map((p) => ({ name: p.title, right: solvedNow.includes(p) ? 1 : 0, wrong: solvedNow.includes(p) ? 0 : 1, skipped: 0, total: 1 })), score: solvedNow.length, negative: false, seconds: Math.round((Math.min(Date.now(), r.deadline) - r.started) / 1000), weak: r.problems.filter((p) => !solvedNow.includes(p)).map((p) => p.topic), total: r.problems.length };
    update((s) => { s.mockRuns ??= {}; s.mockRuns[Date.now()] = rec; actAdd(s, 'mock', 'coding-' + Date.now(), 'Coding mock', { score: rec.score }); });
    setRun(null); setResult(rec);
  };

  if (run?.kind === 'coding') return <CodingRun run={run} onFinish={() => finishCoding(run)} />;
  if (run) return <McqRun run={run} setRun={setRun} onFinish={finishMcq} />;
  if (result) return <MockResult r={result} onDone={() => setResult(null)} />;

  const runs = Object.entries(state.mockRuns || {}).sort((a, b) => b[0] - a[0]);
  return (
    <div className="page">
      <PageHero eyebrow={<><Icon name="clock" size={16} />Mock tests</>} title="Timed mocks" art={<Mascot mood="think" size={160} />}>
        <p>Section-wise scoring, optional negative marking (−0.25 per wrong answer), speed and accuracy analytics, and a revision plan built from your mistakes.</p>
      </PageHero>
      <div className="card" style={{ display: 'grid', gap: 12 }}>
        <div className="filters" role="group" aria-label="Length">{SIZES.map((s) => <button key={s.id} type="button" className="filter" aria-pressed={size === s.id} onClick={() => setSize(s.id)}>{s.label}</button>)}</div>
        <label className="check-row" style={{ maxWidth: 420 }}><input type="checkbox" checked={neg} onChange={(e) => setNeg(e.target.checked)} /><span>Negative marking: −0.25 for each wrong answer</span></label>
      </div>
      <Stagger className="dir-grid" style={{ marginTop: 16 }}>
        {Object.entries(KINDS).map(([k, v]) => (
          <Item key={k} as="button" type="button" className="card dir-card mode-card" disabled={!!loading} onClick={() => start(k)}>
            <span className="stat-tile tone-accent"><Icon name={v.icon} /></span>
            <h3>{v.title}</h3>
            <p className="muted">{v.desc}</p>
            <span className="count">{k === 'coding' ? '3 problems · 90 min' : SIZES.find((s) => s.id === size).label}{loading === k ? ' · preparing…' : ''}</span>
          </Item>
        ))}
      </Stagger>
      <MockAnalytics runs={runs} />
    </div>
  );
}

function useClock(deadline, onEnd) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t); }, []);
  useEffect(() => { if (now >= deadline) onEnd(); }, [now >= deadline]); // eslint-disable-line react-hooks/exhaustive-deps
  return deadline - now;
}

function McqRun({ run, setRun, onFinish }) {
  const left = useClock(run.deadline, () => onFinish(run));
  const [si, qi] = run.at;
  const q = run.sections[si].qs[qi];
  const key = si + '-' + qi;
  const flat = run.sections.flatMap((s, a) => s.qs.map((_, b) => [a, b]));
  const pos = flat.findIndex(([a, b]) => a === si && b === qi);
  const go = (n) => { const t = flat[n]; if (t) setRun((r) => ({ ...r, at: t })); };
  const answered = Object.keys(run.answers).length;
  return (
    <div className="page practice-run">
      <div className="run-head">
        <button type="button" className="btn small" onClick={() => { if (confirm('Submit the mock now?')) onFinish(run); }}>Submit</button>
        <div className="bar" style={{ flex: 1 }}><span style={{ width: (answered / flat.length) * 100 + '%' }} /></div>
        <span className="count">{answered}/{flat.length}</span>
        <span className={'timer-chip' + (left < 120000 ? ' low' : '')} role="timer"><Icon name="clock" size={16} />{fmt(left)}</span>
      </div>
      <div className="filters" role="tablist" aria-label="Sections" style={{ marginBottom: 12 }}>
        {run.sections.map((s, a) => <button key={s.name} type="button" role="tab" className="filter" aria-selected={a === si} aria-pressed={a === si} onClick={() => setRun((r) => ({ ...r, at: [a, 0] }))}>{s.name} · {s.qs.filter((_, b) => run.answers[a + '-' + b] != null).length}/{s.qs.length}</button>)}
      </div>
      <motion.section key={key} className="card quiz-card" initial={{ opacity: 0.4, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.15 }}>
          <p className="eyebrow">{run.sections[si].name} · Question {qi + 1} of {run.sections[si].qs.length}</p>
          <h2 className="question" style={{ whiteSpace: 'pre-wrap' }}>{q.q}</h2>
          <div className="choices">
            {q.options.map((o, j) => <button key={j} type="button" className="choice" aria-pressed={run.answers[key] === j} onClick={() => setRun((r) => ({ ...r, answers: { ...r.answers, [key]: j } }))}><kbd>{String.fromCharCode(65 + j)}</kbd><span style={{ whiteSpace: 'pre-wrap' }}>{String(o)}</span></button>)}
          </div>
          <div className="row">
            <button type="button" className="btn small" disabled={pos === 0} onClick={() => go(pos - 1)}>← Previous</button>
            {run.answers[key] != null && <button type="button" className="btn small" onClick={() => setRun((r) => { const a = { ...r.answers }; delete a[key]; return { ...r, answers: a }; })}>Clear answer</button>}
            {pos < flat.length - 1 ? <button type="button" className="btn small primary" onClick={() => go(pos + 1)}>Next →</button> : <button type="button" className="btn small primary" onClick={() => onFinish(run)}>Finish</button>}
          </div>
      </motion.section>
      <div className="palette" aria-label="Question palette">
        {flat.map(([a, b], n) => <button key={n} type="button" className={'pal' + (run.answers[a + '-' + b] != null ? ' done' : '') + (n === pos ? ' here' : '')} onClick={() => go(n)} aria-label={'Question ' + (n + 1)}>{n + 1}</button>)}
      </div>
    </div>
  );
}

function CodingRun({ run, onFinish }) {
  const left = useClock(run.deadline, onFinish);
  const [i, setI] = useState(0);
  const { state } = useProgress();
  return (
    <div className="page">
      <div className="run-head">
        <button type="button" className="btn small" onClick={() => { if (confirm('End the coding mock now?')) onFinish(); }}>End mock</button>
        <div className="filters" style={{ flex: 1 }}>{run.problems.map((p, k) => <button key={p.id} type="button" className="filter" aria-pressed={i === k} onClick={() => setI(k)}>{(state.solved?.[p.id]?.at || 0) >= run.started && state.solved[p.id].status === 'solved' ? '✓ ' : ''}{k + 1}. {p.difficulty}</button>)}</div>
        <span className={'timer-chip' + (left < 300000 ? ' low' : '')} role="timer"><Icon name="clock" size={16} />{fmt(left)}</span>
      </div>
      <Solve key={run.problems[i].id} p={run.problems[i]} embedded />
    </div>
  );
}

function MockResult({ r, onDone }) {
  const { update } = useProgress();
  const [planned, setPlanned] = useState(false);
  const right = r.sections.reduce((n, s) => n + s.right, 0), wrong = r.sections.reduce((n, s) => n + s.wrong, 0);
  const acc = right + wrong ? Math.round((right / (right + wrong)) * 100) : 0;
  const perQ = r.total ? Math.round(r.seconds / r.total) : 0;
  const plan = () => {
    const today = stamp();
    update((s) => { s.topicReviews ??= {}; r.weak.forEach((k, n) => { const old = s.topicReviews[k]; s.topicReviews[k] = { stage: Math.max(1, Math.min(old?.stage || 1, 4)), due: today + n, at: Date.now() }; }); });
    setPlanned(true);
  };
  return (
    <div className="page">
      <motion.section className="card result-card" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
        <div className="result-art">{acc >= 80 ? <Chest open size={130} /> : <Mascot mood={acc >= 50 ? 'cheer' : 'think'} size={120} />}</div>
        <div>
          <p className="eyebrow">{KINDS[r.kind].title} complete</p>
          <h1>{r.kind === 'coding' ? r.score + ' / ' + r.total + ' solved' : 'Score ' + r.score + ' / ' + r.total}</h1>
          <p className="muted">{r.kind !== 'coding' && <>Accuracy {acc}% · {perQ}s per question · {r.negative ? 'negative marking on' : 'no negative marking'}</>}{r.kind === 'coding' && <>Time used {fmt(r.seconds * 1000)}</>}</p>
        </div>
      </motion.section>
      <h2 className="section-title">Sections</h2>
      <div className="dir-grid">
        {r.sections.map((s) => (
          <div key={s.name} className="card" style={{ display: 'grid', gap: 8 }}>
            <b>{s.name}</b>
            <div className="bar"><span style={{ width: (s.right / s.total) * 100 + '%' }} /></div>
            <span className="count">{s.right} right · {s.wrong} wrong · {s.skipped} skipped</span>
          </div>
        ))}
      </div>
      {r.weak.length > 0 && (
        <section className="card" style={{ display: 'grid', gap: 10, marginTop: 20 }}>
          <h2 style={{ fontSize: '1.15rem' }}>Revision plan from your mistakes</h2>
          <ol className="plan-list">{r.weak.map((k, n) => <li key={k}><Link href={'/m/' + k.replace(':', '/')}>{topicTitle(k)}</Link> <span className="count">· {n === 0 ? 'today' : n === 1 ? 'tomorrow' : 'in ' + n + ' days'}</span></li>)}</ol>
          <button type="button" className="btn primary" disabled={planned} onClick={plan} style={{ justifySelf: 'start' }}>{planned ? 'Added to your reviews ✓' : 'Add this plan to my reviews'}</button>
        </section>
      )}
      {r.review && (
        <>
          <h2 className="section-title">Answer review</h2>
          <div className="list">
            {r.review.sections.flatMap((s, si) => s.qs.map((q, qi) => {
              const a = r.review.answers[si + '-' + qi];
              return (
                <div key={si + '-' + qi} className={'card review-row ' + (a === q.answer ? 'good' : 'miss')}>
                  <div><b style={{ whiteSpace: 'pre-wrap' }}>{q.q}</b><p className="muted" style={{ marginTop: 4 }}>{a == null ? 'Skipped. ' : a === q.answer ? '' : 'You chose ' + String(q.options[a]) + '. '}Answer: <b>{String(q.options[q.answer])}</b>. {q.why}</p></div>
                </div>
              );
            }))}
          </div>
        </>
      )}
      <p style={{ marginTop: 20 }}><button type="button" className="btn" onClick={onDone}>Back to mocks</button></p>
    </div>
  );
}

function MockAnalytics({ runs }) {
  const stats = useMemo(() => {
    const bySection = {}, weak = {};
    for (const [, r] of runs) {
      for (const s of r.sections || []) { const b = (bySection[s.name] ??= { right: 0, att: 0 }); b.right += s.right; b.att += s.right + s.wrong; }
      for (const w of r.weak || []) weak[w] = (weak[w] || 0) + 1;
    }
    return { bySection, weak: Object.entries(weak).sort((a, b) => b[1] - a[1]).slice(0, 8) };
  }, [runs]);
  if (!runs.length) return <div className="card empty-row" style={{ marginTop: 20 }}><Mascot mood="happy" size={64} /><p className="muted">Your mock history, section accuracy and weakest topics appear here after your first mock.</p></div>;
  return (
    <>
      <h2 className="section-title">Your analytics</h2>
      <div className="grid-2">
        <section className="card" style={{ display: 'grid', gap: 10 }}>
          <h3>Accuracy by section</h3>
          {Object.entries(stats.bySection).map(([n, b]) => <div key={n}><div className="row"><span>{n}</span><span className="count">{b.att ? Math.round((b.right / b.att) * 100) : 0}% of {b.att} attempted</span></div><div className="bar"><span style={{ width: (b.att ? (b.right / b.att) * 100 : 0) + '%' }} /></div></div>)}
        </section>
        <section className="card" style={{ display: 'grid', gap: 8 }}>
          <h3>Weakest topics</h3>
          {stats.weak.length ? stats.weak.map(([k, n]) => <Link key={k} href={'/m/' + k.replace(':', '/')} className="item"><span style={{ flex: 1 }}>{topicTitle(k)}</span><span className="count">missed in {n} mock{n === 1 ? '' : 's'}</span></Link>) : <p className="muted">No weak topics yet.</p>}
        </section>
      </div>
      <h3 style={{ margin: '18px 0 8px' }}>Recent mocks</h3>
      <div className="list">{runs.slice(0, 10).map(([ts, r]) => <div key={ts} className="item"><span style={{ flex: 1 }}>{KINDS[r.kind]?.title || r.kind}</span><span className="count">{new Date(Number(ts)).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {r.score} / {r.total}</span></div>)}</div>
    </>
  );
}
