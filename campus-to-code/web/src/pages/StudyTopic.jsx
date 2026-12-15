import TierPill, { examNames } from '@/components/TierPill';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { Badge, Mascot, PageHero } from '@/components/Illustrations';
import { Block, Code } from '@/components/Study';
import { useProgress } from '@/lib/store';
import { loadModule, loadVisuals, moduleById, problemIndex, useLoad } from '@/lib/content';
import Visual from '@/components/Visual';
import { reviewState, review, toggleComplete, topicMastery, INTERVALS } from '@/lib/review';
import { actAdd } from '@/lib/shared';
import { StatusPill } from './Module';

export default function StudyTopic() {
  const { id, topic } = useParams();
  const meta = moduleById[id];
  const { state, ready, update } = useProgress();
  const { data: mod, error } = useLoad(() => loadModule(id), id);
  const { data: vis } = useLoad(() => loadVisuals(id), id);
  if (!meta) return <div className="page"><p className="card">That module does not exist. <Link href="/learn">Back to Learn</Link></p></div>;
  if (!ready || (!mod && !error)) return <div className="page" aria-busy="true"><div className="card skeleton" style={{ height: 240 }} /></div>;
  if (error) return <div className="page"><p className="notice">Could not load this topic. Check your connection and reload.</p></div>;
  const i = mod.topics.findIndex((t) => t.id === topic);
  const t = mod.topics[i];
  if (!t) return <div className="page"><p className="card">Topic not found. <Link href={'/m/' + id}>Back to {meta.title}</Link></p></div>;
  const key = id + ':' + t.id;
  const st = reviewState(state, key);
  const prev = mod.topics[i - 1], next = mod.topics[i + 1];
  const problems = problemIndex.filter((p) => p.topic === key);
  const mastery = topicMastery(state, key);
  const visuals = vis?.[t.id] || [];
  const tmeta = meta.topics.find((x) => x.id === t.id);

  return (
    <div className="page" key={key}>
      <p><Link href={'/m/' + id} className="muted">← {meta.title}</Link></p>
      <PageHero eyebrow={<><Icon name={meta.icon} size={16} />{t.section} · {t.level}</>} title={t.title} art={st.status === 'mastered' ? <Badge icon="trophy" tier="gold" size={130} /> : <Mascot mood={st.status === 'due' ? 'think' : 'happy'} size={150} />}>
        <p>{t.simple}</p>
        <div className="row" style={{ maxWidth: 420 }}><div className="bar" style={{ flex: 1 }}><span style={{ width: mastery + '%' }} /></div><span className="count">{mastery}% mastery</span></div>
        <div className="chips" style={{ marginTop: 10 }}>
          <StatusPill st={st} />
          <TierPill meta={tmeta?.meta} long />
          {tmeta?.meta?.exams?.length > 0 && <span className="pill">{examNames(tmeta.meta).join(' · ')}</span>}
          {tmeta?.drills > 0 && <Link href={'/drill/' + key} className="btn small primary"><Icon name="zap" size={16} />Timed drill · {tmeta.drills}</Link>}
          <Link href="/" className="btn small" onClick={() => update((s) => { s.live.clock = { id: Date.now(), mode: 'down', minutes: 25, startedAt: Date.now(), elapsed: 0, topic: key, by: 'this topic page', at: Date.now() }; })}><Icon name="clock" size={16} />Focus 25 min</Link>
          <button type="button" className="btn small" aria-pressed={!!state.bookmarks?.[key]} onClick={() => update((s) => { s.bookmarks[key] = !s.bookmarks[key]; })}><Icon name="star" size={16} />{state.bookmarks?.[key] ? 'Bookmarked' : 'Bookmark'}</button>
        </div>
      </PageHero>

      <ReviewBar st={st} onToggle={() => toggleComplete(update, key, t.title)} onReview={(ok) => review(update, key, t.title, ok)} />

      <div className="lab-steps">
        <Block kind="concept" title="In simple words" icon="sparkles"><p>{t.simple}</p>{visuals[0] && <Visual v={visuals[0]} />}</Block>
        <Block kind="concept" title="Deep dive" icon="brain">
          {visuals[1] && <Visual v={visuals[1]} />}
          <KeyPoints paragraphs={t.deep} />
        </Block>
        {t.diagram && <Block kind="formula" title="Diagram" icon="map"><pre className="diagram" aria-label="Diagram">{t.diagram}</pre></Block>}
        <Block kind="example" title={'Worked example' + (t.examples.length > 1 ? 's' : '')} icon="book">
          {t.examples.map((e, k) => (
            <div key={k} className="example-item">
              <h4>{e.title}</h4>
              <p style={{ whiteSpace: 'pre-line' }}>{e.body}</p>
              {e.code && <Code>{e.code}</Code>}
            </div>
          ))}
        </Block>
        <Block kind="task" title="Interview questions" icon="briefcase">
          {t.interview.map((x, k) => <Expand key={k} q={x.q} a={x.a} />)}
        </Block>
        <Block kind="pitfall" title="Common pitfalls" icon="shield"><ul className="pitfalls">{t.pitfalls.map((p, k) => <li key={k}>{p}</li>)}</ul></Block>
        <Block kind="task" title={'Practice · ' + t.practice.length + ' questions'} icon="target"><Practice t={t} k={key} /></Block>
        <Block kind="example" title="Flashcards" icon="layers"><Deck cards={t.flashcards} /></Block>
        {problems.length > 0 && (
          <Block kind="task" title="Code it" icon="code">
            <div className="chips">{problems.slice(0, 8).map((p) => <Link key={p.id} href={'/problems/' + p.id} className={'pill' + (state.solved?.[p.id]?.status === 'solved' ? ' good' : '')}>{state.solved?.[p.id]?.status === 'solved' ? '✓ ' : ''}{p.title} · {p.difficulty}</Link>)}</div>
          </Block>
        )}
        {t.links?.length > 0 && (
          <Block kind="concept" title="Further practice" icon="external">
            <div className="chips">{t.links.map((l) => <a key={l.url} className="btn small" href={l.url} target="_blank" rel="noopener noreferrer">{l.label}<Icon name="external" size={14} /></a>)}</div>
          </Block>
        )}
        <Block kind="concept" title="My notes" icon="pad">
          <textarea className="input" rows={3} value={state.studyNotes?.[key] || ''} onChange={(e) => update((s) => { s.studyNotes[key] = e.target.value; })} placeholder="Your own summary, a mistake you made, a new example…" aria-label="My notes" />
        </Block>
      </div>

      <div className="row" style={{ marginTop: 20 }}>
        {prev ? <Link href={'/m/' + id + '/' + prev.id} className="btn">← {prev.title}</Link> : <span />}
        {next ? <Link href={'/m/' + id + '/' + next.id} className="btn primary">{next.title} →</Link> : <Link href={'/m/' + id} className="btn primary">Module overview →</Link>}
      </div>
    </div>
  );
}

function ReviewBar({ st, onToggle, onReview }) {
  return (
    <motion.section className="card review-bar" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      {st.status === 'new' && <><p><b>Finished studying?</b> Mark it complete and it comes back for review after {INTERVALS.join(', ')} days.</p><button type="button" className="btn primary" onClick={onToggle}><Icon name="check" size={18} />Mark complete</button></>}
      {st.status === 'scheduled' && <><p><b>Complete.</b> Next review in {st.inDays} day{st.inDays === 1 ? '' : 's'} (review {st.stage} of 4).</p><button type="button" className="btn small" onClick={onToggle}>Undo complete</button></>}
      {st.status === 'due' && <><p><b>Review {st.stage} of 4 is due.</b> Try the practice and flashcards without the notes, then be honest:</p><div className="chips"><button type="button" className="btn primary" onClick={() => onReview(true)}>I remembered it</button><button type="button" className="btn" onClick={() => onReview(false)}>I forgot parts</button></div></>}
      {st.status === 'mastered' && <p><b>Mastered.</b> You passed all four reviews. Revisit it before interviews.</p>}
    </motion.section>
  );
}

function Expand({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="expand">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}><span>{q}</span><motion.span animate={{ rotate: open ? 180 : 0 }} style={{ display: 'grid' }}><Icon name="chevron" size={18} /></motion.span></button>
      <AnimatePresence initial={false}>{open && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>{a}</motion.p>}</AnimatePresence>
    </div>
  );
}

const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9.%/+-]/g, '');
function Practice({ t, k }) {
  const { state, update } = useProgress();
  const [ans, setAns] = useState({}); // index -> {pick | text, ok}
  const [texts, setTexts] = useState({});
  const answered = Object.keys(ans).length;
  const right = Object.values(ans).filter((x) => x.ok).length;
  const best = state.topicQuiz?.[k];
  const record = (i, ok, extra) => {
    const next = { ...ans, [i]: { ok, ...extra } };
    setAns(next);
    if (Object.keys(next).length === t.practice.length) {
      const r = Object.values(next).filter((x) => x.ok).length;
      update((s) => {
        s.topicQuiz ??= {};
        if (!s.topicQuiz[k] || r > s.topicQuiz[k].right) s.topicQuiz[k] = { right: r, total: t.practice.length, at: Date.now() };
        s.scores['t:' + k] = Math.max(s.scores['t:' + k] || 0, r); // 10 XP per correct answer, best score only
        actAdd(s, 'quiz', k, t.title + ' practice', { score: r, total: t.practice.length });
      });
    }
  };
  return (
    <div className="practice-list">
      <p className="muted">{best ? 'Best: ' + best.right + ' / ' + best.total + '. ' : ''}Each new best score earns 10 XP per correct answer.</p>
      {t.practice.map((q, i) => {
        const a = ans[i];
        return (
          <div key={i} className="pq">
            <p className="pq-q"><b>{i + 1}.</b> <span style={{ whiteSpace: 'pre-wrap' }}>{q.q}</span></p>
            {q.type === 'mcq' ? (
              <div className="choices">
                {q.options.map((o, j) => {
                  const cls = !a ? '' : j === q.answer ? ' correct' : j === a.pick ? ' incorrect' : '';
                  return <motion.button key={j} type="button" className={'choice' + cls} disabled={!!a} whileTap={{ scale: 0.98 }} animate={a && a.pick === j && !a.ok ? { x: [0, -6, 6, -3, 3, 0] } : {}} onClick={() => record(i, j === q.answer, { pick: j })}><kbd>{String.fromCharCode(65 + j)}</kbd><span style={{ whiteSpace: 'pre-wrap' }}>{String(o)}</span></motion.button>;
                })}
              </div>
            ) : (
              <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
                <input className="input" style={{ flex: 1, minWidth: 180 }} disabled={!!a} value={texts[i] || ''} onChange={(e) => setTexts({ ...texts, [i]: e.target.value })} placeholder="Your answer" aria-label={'Answer to question ' + (i + 1)} />
                {!a && <button type="button" className="btn small primary" onClick={() => record(i, norm(texts[i] || '') !== '' && norm(texts[i]) === norm(q.answer), { text: texts[i] || '' })}>Check</button>}
              </div>
            )}
            {a && (
              <motion.div className={'sheet ' + (a.ok ? 'good' : 'bad')} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} role="status">
                <b>{a.ok ? 'Correct' : q.type === 'mcq' ? 'Answer: ' + String(q.options[q.answer]) : 'Expected: ' + q.answer}</b>
                <p>{q.why}</p>
                {!a.ok && q.type === 'short' && <button type="button" className="btn small" onClick={() => { const n = { ...ans, [i]: { ...a, ok: true } }; setAns(n); }}>My answer means the same</button>}
              </motion.div>
            )}
          </div>
        );
      })}
      {answered === t.practice.length && (
        <div className="sheet good" style={{ display: 'flex', gap: 12, alignItems: 'center' }}><Mascot mood={right >= t.practice.length * 0.8 ? 'cheer' : 'think'} size={60} /><div><b>{right} / {t.practice.length} correct.</b><p>{right >= t.practice.length * 0.8 ? 'Strong. Mark the topic complete if you have not yet.' : 'Re-read the deep dive and pitfalls, then try again.'}</p><button type="button" className="btn small" onClick={() => { setAns({}); setTexts({}); }}>Try again</button></div></div>
      )}
    </div>
  );
}

function Deck({ cards }) {
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const c = cards[i];
  return (
    <div className="t-deck">
      <motion.button type="button" className="t-flash" onClick={() => setFlip(!flip)} aria-label={flip ? 'Show question' : 'Show answer'} animate={{ rotateY: flip ? 180 : 0 }} transition={{ duration: 0.4 }} style={{ transformStyle: 'preserve-3d' }}>
        <span className="t-face">{c.front}</span>
        <span className="t-face t-back">{c.back}</span>
      </motion.button>
      <div className="row">
        <button type="button" className="btn small" disabled={i === 0} onClick={() => { setI(i - 1); setFlip(false); }}>← Prev</button>
        <span className="count">{i + 1} / {cards.length} · tap to flip</span>
        <button type="button" className="btn small" disabled={i === cards.length - 1} onClick={() => { setI(i + 1); setFlip(false); }}>Next →</button>
      </div>
    </div>
  );
}

// Long paragraphs become numbered key points: the first sentence shows, the rest opens on demand.
const splitLead = (p) => {
  const re = /[.!?]\s+/g;
  let m;
  while ((m = re.exec(p))) {
    const end = m.index + 1;
    if (end < 25) continue;
    if (/\b(e\.g|i\.e|vs|etc|approx|Dr|Mr|Ms|No)\.$/i.test(p.slice(Math.max(0, end - 7), end))) continue;
    if (/\d\.$/.test(p.slice(end - 2, end)) && /^\d/.test(p.slice(re.lastIndex))) continue;
    return [p.slice(0, end), p.slice(re.lastIndex)];
  }
  return [p, ''];
};
function KeyPoints({ paragraphs }) {
  return (
    <ol className="kp-list">
      {paragraphs.map((p, k) => {
        const [lead, rest] = splitLead(p);
        return (
          <li key={k} className="kp">
            <span className="kp-num" aria-hidden="true">{k + 1}</span>
            {rest ? (
              <details>
                <summary><span>{lead}</span><span className="kp-more">More</span></summary>
                <p>{rest}</p>
              </details>
            ) : <p className="kp-lead">{lead}</p>}
          </li>
        );
      })}
    </ol>
  );
}
