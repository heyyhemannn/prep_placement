import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useParams } from 'react-router-dom';
import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { Chest, Mascot, PageHero } from '@/components/Illustrations';
import { Code } from '@/components/Study';
import { useProgress } from '@/lib/store';
import { stamp } from '@/lib/dates';
import { problemIndex, topicTitle } from '@/lib/content';
import { loadDrills, tally } from '@/lib/drills';
import { answerStats, pick, QUANT, REASONING, sectionOf, seeded, TECHNICAL, VERBAL } from '@/lib/exams';
import { actAdd } from '@/lib/shared';

export const MIX = [['Quant', QUANT, 10], ['Reasoning', REASONING, 10], ['Verbal', VERBAL, 5], ['Technical', TECHNICAL, 5]];

// Today's mix is the same all day on every device; weak topics get picked first.
export function buildMix(drills, state, day) {
  const rnd = seeded(day * 2654435761);
  const weakness = (keys) => { const s = answerStats(state, keys, 30).byTopic; return (d) => { const t = s[d.topic]; return t && t.total >= 3 ? 1 - t.right / t.total : 0.3; }; };
  return MIX.flatMap(([name, keys, n]) => {
    const set = new Set(keys);
    return pick(drills.filter((d) => set.has(d.topic) && d.level !== 'hard'), n, rnd, weakness(keys)).map((q) => ({ q, section: name }));
  });
}
export const mixProblem = (day) => {
  const pool = problemIndex.filter((p) => p.file.includes('exam-style'));
  const list = pool.length ? pool : problemIndex;
  return list.length ? list[(day * 31) % list.length] : null;
};

// /daily is the mixed set; /drill/:key is a 15-question timed drill on one topic (fresh questions each time).
export default function DailyMix() {
  const { key: topicKey } = useParams();
  const { state, ready, update } = useProgress();
  const day = stamp();
  const label = topicKey ? 'Timed drill · ' + topicTitle(topicKey) : 'Daily mix';
  const [items, setItems] = useState(null);
  const [at, setAt] = useState(0);
  const [error, setError] = useState('');
  const shown = useRef(Date.now());
  const doneKey = topicKey ? 'drill:' + topicKey : 'mix:' + day;
  const best = state.scores?.[doneKey];

  useEffect(() => {
    if (!ready) return;
    loadDrills().then((d) => { const m = topicKey ? pick(d.filter((x) => x.topic === topicKey), 15).map((q) => ({ q, section: sectionOf(topicKey) })) : buildMix(d, state, day); if (!m.length) setError('The question banks are still being added. Check back after the next update.'); setItems(m); }).catch(() => setError('Could not load the question bank. Check your connection and reload.'));
  }, [ready, day, topicKey]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready || (!items && !error)) return <div className="page" aria-busy="true"><div className="card skeleton" style={{ height: 240 }} /></div>;
  const prob = mixProblem(day);
  const finished = items && items.length && at >= items.length;

  const answer = (j) => {
    const secs = (Date.now() - shown.current) / 1000;
    const next = items.slice(); next[at] = { ...next[at], pick: j, seconds: secs };
    setItems(next);
    if (next.every((x) => x.pick != null)) {
      const right = next.filter((x) => x.pick === x.q.answer).length;
      const names = [...new Set(next.map((x) => x.section))];
      const sections = names.map((name) => { const xs = next.filter((x) => x.section === name); const r = xs.filter((x) => x.pick === x.q.answer).length; return { name, right: r, wrong: xs.length - r, skipped: 0, total: xs.length, seconds: Math.round(xs.reduce((a, x) => a + x.seconds, 0)) }; });
      update((s) => {
        s.mockRuns ??= {};
        s.mockRuns[Date.now()] = { kind: topicKey ? 'drill' : 'daily-mix', title: label, sections, score: right, total: next.length, negative: false, seconds: Math.round(next.reduce((a, x) => a + x.seconds, 0)), weak: [], topics: tally(next) };
        s.scores[doneKey] = Math.max(s.scores[doneKey] || 0, Math.round(right / 3)); // 10 XP per 3 right; only the best run counts, so replays add nothing
        actAdd(s, 'quiz', doneKey + (topicKey ? '-' + day : ''), label, { score: right, total: next.length });
      });
    }
  };
  const next = () => { setAt(at + 1); shown.current = Date.now(); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  if (error) return <div className="page"><p className="notice">{error}</p></div>;
  if (finished) {
    const right = items.filter((x) => x.pick === x.q.answer).length;
    const wrong = items.filter((x) => x.pick !== x.q.answer);
    return (
      <div className="page">
        <motion.section className="card result-card" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="result-art">{right >= items.length * 0.8 ? <Chest open size={130} /> : <Mascot mood="cheer" size={120} />}</div>
          <div><p className="eyebrow">{label} complete</p><h1>{right} / {items.length}</h1><p className="muted">Average {Math.round(items.reduce((a, x) => a + x.seconds, 0) / items.length)}s per question. Results feed your exam readiness.</p></div>
        </motion.section>
        <div className="dir-grid" style={{ marginTop: 16 }}>
          {[...new Set(items.map((x) => x.section))].map((name) => { const xs = items.filter((x) => x.section === name); const r = xs.filter((x) => x.pick === x.q.answer).length; return <div key={name} className="card" style={{ display: 'grid', gap: 6 }}><b>{name}</b><div className="bar"><span style={{ width: (r / xs.length) * 100 + '%' }} /></div><span className="count">{r} / {xs.length}</span></div>; })}
        </div>
        {prob && !topicKey && <Link href={'/problems/' + prob.id} className="card quest-next" style={{ marginTop: 16, textDecoration: 'none', color: 'var(--ink)' }}><span className="stat-tile tone-gold"><Icon name="code" /></span><div style={{ flex: 1 }}><p className="eyebrow">Last one: today’s coding problem</p><h2 style={{ fontSize: '1.2rem' }}>{prob.title}</h2><p className="count">{prob.difficulty}{state.solved?.[prob.id]?.status === 'solved' ? ' · solved' : ''}</p></div><span className="btn primary">Solve<Icon name="arrow" size={18} /></span></Link>}
        {wrong.length > 0 && <><h2 className="section-title">Review your mistakes</h2><div className="list">{wrong.map((x, n) => <div key={n} className="card review-row miss"><div><p className="count">{x.section} · {topicTitle(x.q.topic)}</p><b style={{ whiteSpace: 'pre-wrap' }}>{x.q.q}</b>{x.q.code && <Code>{x.q.code}</Code>}<p className="muted" style={{ marginTop: 4 }}>You chose {String(x.q.options[x.pick])}. Answer: <b>{String(x.q.options[x.q.answer])}</b>. {x.q.why}</p></div></div>)}</div></>}
        <p style={{ marginTop: 18 }} className="chips"><button type="button" className="btn" onClick={() => { setItems(items.map(({ q, section }) => ({ q, section }))); setAt(0); shown.current = Date.now(); }}>Try again</button>{topicKey && <Link href={'/m/' + topicKey.replace(':', '/')} className="btn">Back to the topic</Link>}<Link href="/exams" className="btn primary">Exam readiness</Link></p>
      </div>
    );
  }

  const it = items[at];
  return (
    <div className="page practice-run">
      {at === 0 && it.pick == null && (
        <PageHero eyebrow={<><Icon name="zap" size={16} />{topicKey ? label : 'Daily mix · ' + items.length + ' questions + 1 coding problem'}</>} title={topicKey ? topicTitle(topicKey) : 'Today’s exam warm-up'} art={<Mascot mood="happy" size={140} />}>
          {topicKey ? <p>{items.length} timed exam-style questions, picked at random each time. Each one shows the time an exam would allow.</p> : <p>10 quant, 10 reasoning, 5 verbal and 5 technical questions in exam style, with your weak topics first. Answers are checked instantly and timed.{best != null ? ' You have already finished today’s mix once.' : ''}</p>}
        </PageHero>
      )}
      <div className="run-head"><span className="eyebrow" style={{ flex: 1 }}>{it.section} · {topicTitle(it.q.topic)}</span><div className="bar" style={{ flex: 1 }}><span style={{ width: (at / items.length) * 100 + '%' }} /></div><span className="count">{at + 1}/{items.length}</span></div>
      <motion.section key={at} className="card quiz-card" initial={{ opacity: 0.4, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.15 }}>
        {it.q.passage && <div className="passage" tabIndex={0} aria-label="Passage">{it.q.passage}</div>}
        <h2 className="question" style={{ whiteSpace: 'pre-wrap' }}>{it.q.q}</h2>
        {it.q.code && <Code>{it.q.code}</Code>}
        <div className="choices">
          {it.q.options.map((o, j) => {
            const cls = it.pick == null ? '' : j === it.q.answer ? ' correct' : j === it.pick ? ' incorrect' : '';
            return <button key={j} type="button" className={'choice' + cls} disabled={it.pick != null} onClick={() => answer(j)}><kbd>{String.fromCharCode(65 + j)}</kbd><span style={{ whiteSpace: 'pre-wrap' }}>{String(o)}</span></button>;
          })}
        </div>
        {it.pick != null && (
          <div className={'sheet ' + (it.pick === it.q.answer ? 'good' : 'bad')} role="status">
            <b>{it.pick === it.q.answer ? 'Correct' : 'Answer: ' + String(it.q.options[it.q.answer])}</b> <span className="count">· {Math.round(it.seconds)}s (budget {it.q.seconds}s)</span>
            <p>{it.q.why}</p>
            <button type="button" className="btn small primary" onClick={next}>{at + 1 < items.length ? 'Next →' : 'See results'}</button>
          </div>
        )}
      </motion.section>
    </div>
  );
}
