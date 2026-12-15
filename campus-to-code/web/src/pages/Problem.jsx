import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { Mascot } from '@/components/Illustrations';
import { Code } from '@/components/Study';
import { useProgress } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { loadProblem, problemIndex, topicTitle, useLoad } from '@/lib/content';
import { LANGS, STARTERS, runTests, verdictText, warmUp } from '@/lib/runner';
import { actAdd } from '@/lib/shared';

const CodeEditor = lazy(() => import('@/components/CodeEditor'));
const points = { easy: 2, medium: 3, hard: 5 }; // ×10 XP, first solve only (scores keep the best)

export default function Problem() {
  const { id } = useParams();
  const { data: p, error } = useLoad(() => loadProblem(id), id);
  const { ready } = useProgress();
  if (error) return <div className="page"><p className="card">Problem not found. <Link href="/problems">All problems</Link></p></div>;
  if (!p || !ready) return <div className="page" aria-busy="true"><div className="card skeleton" style={{ height: 300 }} /></div>;
  return <Solve key={p.id} p={p} />;
}

export function Solve({ p, embedded = false }) {
  const { state, update } = useProgress();
  const { theme } = useTheme();
  const [lang, setLang] = useState(state.live?.codeLang && LANGS[state.live.codeLang] ? state.live.codeLang : 'python');
  const saved = state.code?.[p.id + ':' + lang];
  const [src, setSrc] = useState(saved ?? STARTERS[lang]);
  const [busy, setBusy] = useState('');
  const [results, setResults] = useState(null);
  const [message, setMessage] = useState('');
  const [hints, setHints] = useState(0);
  const [showEditorial, setShowEditorial] = useState(false);
  const timer = useRef();
  const status = state.solved?.[p.id]?.status;
  const idx = problemIndex.findIndex((x) => x.id === p.id);
  const next = problemIndex[idx + 1];

  useEffect(() => { warmUp(lang); }, [lang]);
  const change = (v) => {
    setSrc(v);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => update((s) => { s.code ??= {}; s.code[p.id + ':' + lang] = v; }), 800); // save and sync once typing pauses
  };
  const pickLang = (l) => {
    setLang(l);
    setSrc(state.code?.[p.id + ':' + l] ?? STARTERS[l]);
    setResults(null);
    update((s) => { s.live.codeLang = l; });
  };

  const go = async (all) => {
    const tests = all ? [...p.samples, ...p.tests] : p.samples;
    setBusy(all ? 'submit' : 'run'); setMessage(''); setResults([]);
    if (lang === 'python' && !window.__pyReady) setMessage('Loading Python in your browser (first time only)…');
    try {
      const res = await runTests(lang, src, tests, (r) => { window.__pyReady = true; setMessage(''); setResults(r.map((x, i) => ({ ...x, hidden: i >= p.samples.length }))); });
      const ok = res.length === tests.length && res.every((r) => r.verdict === 'AC');
      update((s) => {
        s.solved ??= {};
        const prev = s.solved[p.id] || {};
        if (all) {
          s.solved[p.id] = { status: ok || prev.status === 'solved' ? 'solved' : 'attempted', lang, at: Date.now(), tries: (prev.tries || 0) + 1 };
          if (ok) {
            if (prev.status !== 'solved') actAdd(s, 'problem', p.id, p.title, { difficulty: p.difficulty });
            s.scores['p:' + p.id] = Math.max(s.scores['p:' + p.id] || 0, points[p.difficulty]);
          }
        } else if (!prev.status) s.solved[p.id] = { status: 'attempted', lang, at: Date.now(), tries: 0 };
        s.code ??= {}; s.code[p.id + ':' + lang] = src;
      });
      if (all) setMessage(ok ? 'Accepted on all ' + tests.length + ' tests.' : 'Not accepted yet. Check the first failing test below.');
    } catch (e) { setMessage(e.message); setResults(null); }
    setBusy('');
  };

  const passed = results?.filter((r) => r.verdict === 'AC').length || 0;
  const submitted = busy !== 'run' && results && results.length > p.samples.length;
  return (
    <div className="page solve-page">
      {!embedded && <p><Link href="/problems" className="muted">← All problems</Link></p>}
      <div className="solve-grid">
        <section className="card statement" aria-labelledby="ptitle">
          <div className="row"><span className={'pill ' + { easy: 'good', medium: 'accent', hard: 'gold' }[p.difficulty]}>{p.difficulty}</span><span className="count">{p.pattern}</span></div>
          <h1 id="ptitle" style={{ fontSize: '1.5rem' }}>{p.title}{status === 'solved' && <span className="pill good" style={{ marginLeft: 8, verticalAlign: 'middle' }}><Icon name="check" size={14} />Solved</span>}</h1>
          <p style={{ whiteSpace: 'pre-line' }}>{p.statement}</p>
          <h3>Input</h3><p style={{ whiteSpace: 'pre-line' }}>{p.input}</p>
          <h3>Output</h3><p style={{ whiteSpace: 'pre-line' }}>{p.output}</p>
          {p.constraints?.length > 0 && <><h3>Constraints</h3><ul>{p.constraints.map((c) => <li key={c}><code>{c}</code></li>)}</ul></>}
          {p.samples.map((s, i) => (
            <div key={i} className="sample">
              <h3>Example {i + 1}</h3>
              <div className="io"><div><span className="count">Input</span><pre>{s.input}</pre></div><div><span className="count">Output</span><pre>{s.output}</pre></div></div>
              {s.explain && <p className="muted">{s.explain}</p>}
            </div>
          ))}
          <div className="chips">
            <button type="button" className="btn small" aria-pressed={!!state.bookmarks?.['p:' + p.id]} onClick={() => update((s) => { s.bookmarks['p:' + p.id] = !s.bookmarks['p:' + p.id]; })}><Icon name="star" size={16} />{state.bookmarks?.['p:' + p.id] ? 'Bookmarked' : 'Bookmark'}</button>
            <Link href={'/m/' + p.topic.replace(':', '/')} className="btn small"><Icon name="book" size={16} />Study {topicTitle(p.topic)}</Link>
          </div>
          <h3>Hints</h3>
          {p.hints.slice(0, hints).map((h, i) => <p key={i} className="hint"><b>Hint {i + 1}.</b> {h}</p>)}
          {hints < p.hints.length && <button type="button" className="btn small" onClick={() => setHints(hints + 1)}>Show hint {hints + 1} of {p.hints.length}</button>}
          <h3>Editorial</h3>
          {showEditorial ? (
            <>
              <p style={{ whiteSpace: 'pre-line' }}>{p.editorial}</p>
              <p><b>Complexity:</b> {p.complexity}</p>
              <details className="code-details"><summary>Reference solution (Python)</summary><Code>{p.solution.python}</Code></details>
            </>
          ) : <button type="button" className="btn small" onClick={() => setShowEditorial(true)}>Reveal editorial (try first)</button>}
          <h3>Notes</h3>
          <textarea className="input" rows={3} value={state.studyNotes?.['p:' + p.id] || ''} onChange={(e) => update((s) => { s.studyNotes['p:' + p.id] = e.target.value; })} placeholder="Your approach, the bug you hit, the pattern to remember" aria-label="Notes for this problem" />
        </section>

        <section className="editor-pane" aria-label="Solution">
          <div className="row editor-bar">
            <select className="input" style={{ width: 'auto' }} value={lang} onChange={(e) => pickLang(e.target.value)} aria-label="Language">{Object.entries(LANGS).map(([k, l]) => <option key={k} value={k}>{l.label}</option>)}</select>
            <span className="count">{LANGS[lang].where}</span>
          </div>
          <Suspense fallback={<div className="code-editor skeleton" style={{ height: 360 }} />}>
            <CodeEditor value={src} onChange={change} lang={lang} dark={theme === 'dark'} onRun={() => go(false)} label={'Solution in ' + LANGS[lang].label} />
          </Suspense>
          <div className="chips">
            <button type="button" className="btn" disabled={!!busy} onClick={() => go(false)}><Icon name="play" size={16} />{busy === 'run' ? 'Running…' : 'Run samples'}</button>
            <button type="button" className="btn primary" disabled={!!busy} onClick={() => go(true)}><Icon name="check" size={16} />{busy === 'submit' ? 'Judging…' : 'Submit'}</button>
            <button type="button" className="btn small" disabled={!!busy} onClick={() => change(STARTERS[lang])}>Reset</button>
            <span className="count">Ctrl/⌘ + Enter runs samples</span>
          </div>
          {message && <p className="notice" role="status">{message}</p>}
          <AnimatePresence>
            {results?.length > 0 && (
              <motion.div className="results" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} aria-live="polite">
                <div className="row"><b>{passed} / {busy ? results.length : results.length} passed</b>{submitted && passed === results.length && <span className="pill good"><Icon name="trophy" size={14} />Accepted</span>}</div>
                {submitted && passed === results.length && <div className="sheet good" style={{ display: 'flex', gap: 12, alignItems: 'center' }}><Mascot mood="cheer" size={56} /><div><b>Accepted!</b><p>{status === 'solved' ? 'Counted once: +' + points[p.difficulty] * 10 + ' XP on your first solve.' : ''}</p>{next && <Link href={'/problems/' + next.id} className="btn small primary">Next · {next.title} →</Link>}</div></div>}
                <div className="test-grid">
                  {results.map((r, i) => <span key={i} className={'test ' + (r.verdict === 'AC' ? 'ok' : 'bad')} title={verdictText[r.verdict]}>{r.hidden ? 'H' : 'S'}{i + 1}</span>)}
                </div>
                {results.filter((r) => r.verdict !== 'AC').slice(0, 1).map((r, i) => (
                  <div key={i} className="fail">
                    <b>{verdictText[r.verdict]}{r.hidden ? ' on a hidden test' : ''}</b> · {r.ms} ms
                    {!r.hidden && <div className="io"><div><span className="count">Input</span><pre>{r.input}</pre></div><div><span className="count">Expected</span><pre>{r.output}</pre></div></div>}
                    {!r.hidden && r.verdict === 'WA' && <><span className="count">Your output</span><pre>{r.got || '(nothing printed)'}</pre></>}
                    {r.hidden && r.verdict === 'WA' && <p className="muted">Hidden tests stay hidden. Think about edge cases: empty input, one element, duplicates, negatives, the largest values.</p>}
                    {r.err && <pre className="err">{r.err.slice(-1500)}</pre>}
                  </div>
                ))}
                <p className="count">Times: {results.map((r) => r.ms + ' ms').join(' · ')}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>
    </div>
  );
}
