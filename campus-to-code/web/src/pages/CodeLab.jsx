import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { Badge, Mascot, PageHero } from '@/components/Illustrations';
import { Item, Stagger } from '@/components/Motion';
import { Block, Code } from '@/components/Study';
import { useProgress } from '@/lib/store';
import { labs, partsFor, programGuides, runnableProgram, sampleRuns, languageLabs, roadLabs, roadStages, strands, actAdd } from '@/lib/shared';

// Same study order and pattern groups as the classic code lab.
const studyOrder = [13, 14, 17, 9, 10, 15, 1, 16, 8, 18, 19, 20, 0, 23, 2, 4, 3, 21, 22, 24, 5, 25, 26, 27, 6, 30, 28, 29, 31, 32, 33, 34, 35, 36, 37, 11, 7, 38, 39, 12];
const patternOrder = ['Number basics', 'Arrays & hashing', 'Strings & windows', 'Search & sort', 'Lists & stacks', 'Trees & graphs', 'DP & greedy'];
const ordered = patternOrder.flatMap((g) => studyOrder.filter((i) => programGuides[i].group === g));
const patternIcon = { 'Number basics': 'percent', 'Arrays & hashing': 'grid', 'Strings & windows': 'layers', 'Search & sort': 'search', 'Lists & stacks': 'bars', 'Trees & graphs': 'map', 'DP & greedy': 'brain' };
const normalize = (v) => String(v || '').trim().replace(/\s+/g, ' ');

function download(name, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export default function CodeLab() {
  const { i } = useParams();
  const { ready } = useProgress();
  if (!ready) return <div className="page" aria-busy="true" />;
  const n = Number(i);
  if (i != null && labs[n]) return <LabDetail i={n} />;
  return <LabHome />;
}

function LabHome() {
  const { state } = useProgress();
  const [tab, setTab] = useState('programs');
  const [q, setQ] = useState('');
  const passed = labs.filter((_, k) => state.passed[k]).length;
  const next = ordered.find((k) => !state.passed[k]);
  const match = (k) => !q || [labs[k][0], programGuides[k].group, labs[k][1]].join(' ').toLowerCase().includes(q.toLowerCase());
  return (
    <div className="page">
      <PageHero eyebrow={<><Icon name="code" size={16} />Code lab · Python</>} title="Code lab" art={<Mascot mood="think" size={170} />}>
        <p>40 placement programs from digit sums to graphs and dynamic programming. Each one walks from the question to the algorithm, pseudocode, a fill-in editor, a step-by-step trace and edge-case tests.</p>
        <div className="row" style={{ maxWidth: 440 }}><div className="bar" style={{ flex: 1 }}><span style={{ width: (passed / labs.length) * 100 + '%' }} /></div><span className="count">{passed} / {labs.length} passed</span></div>
        {next != null && <p style={{ marginTop: 12 }}><Link href={'/code/' + next} className="btn primary">Next in study order · {labs[next][0]}<Icon name="arrow" size={18} /></Link></p>}
      </PageHero>

      <div className="filters" role="tablist" aria-label="Lab sections">
        {[['programs', 'DSA programs · ' + labs.length], ['languages', 'Predict the output · 30'], ['projects', 'Project labs · ' + Object.keys(roadLabs).length]].map(([k, label]) => (
          <button key={k} type="button" role="tab" className="filter" aria-selected={tab === k} aria-pressed={tab === k} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>

      {tab === 'programs' && (
        <>
          <label className="search-field"><Icon name="search" size={18} /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search: BFS, binary search, stacks…" aria-label="Search programs" /></label>
          {patternOrder.map((g) => {
            const ids = ordered.filter((k) => programGuides[k].group === g && match(k));
            if (!ids.length) return null;
            const all = ordered.filter((k) => programGuides[k].group === g);
            const done = all.filter((k) => state.passed[k]).length;
            return (
              <section key={g} style={{ marginTop: 22 }}>
                <div className="unit-head card"><span className="stat-tile tone-accent"><Icon name={patternIcon[g]} /></span><div style={{ flex: 1 }}><b>{g}</b><br /><span className="count">{done} / {all.length} passed</span></div>{done === all.length && <Badge icon="code" tier="gold" size={44} />}</div>
                <Stagger className="dir-grid" style={{ marginTop: 12 }}>
                  {ids.map((k) => (
                    <Item key={k} as={Link} href={'/code/' + k} className={'card dir-card lab-tile' + (state.passed[k] ? ' done' : '') + (k === next ? ' current' : '')}>
                      <div className="row"><span className="count">#{ordered.indexOf(k) + 1}</span>{state.passed[k] ? <span className="pill good"><Icon name="check" size={14} />Passed</span> : k === next ? <span className="pill">Up next</span> : null}</div>
                      <h3>{labs[k][0]}</h3>
                      <p className="muted clamp">{labs[k][1]}</p>
                    </Item>
                  ))}
                </Stagger>
              </section>
            );
          })}
        </>
      )}

      {tab === 'languages' && <LanguageLabs />}
      {tab === 'projects' && (
        <Stagger className="list" style={{ marginTop: 18 }}>
          {Object.entries(roadLabs).map(([id, [file, title, how, code]]) => {
            const stage = roadStages.find((s) => s.id === id);
            return (
              <Item key={id} className="card" style={{ display: 'grid', gap: 12 }}>
                <div className="row"><div><p className="eyebrow">{stage ? stage.title : id}</p><h3>{title}</h3></div><button type="button" className="btn small" onClick={() => download(file + '.py', code)}><Icon name="arrow" size={16} />{file}.py</button></div>
                <p className="muted">{how}</p>
                <details className="code-details"><summary>Show the full program</summary><Code>{code}</Code></details>
                {stage && <Link href={'/roadmap/' + stage.track} className="muted">Part of the {stage.title} roadmap stage →</Link>}
              </Item>
            );
          })}
        </Stagger>
      )}
    </div>
  );
}

function LanguageLabs() {
  const [lang, setLang] = useState('Python');
  return (
    <div style={{ marginTop: 18 }}>
      <p className="muted">Read each short program, write down what it prints, then reveal the output and the reason. These are the tricks interviewers like to ask about.</p>
      <div className="filters" style={{ margin: '12px 0' }}>{Object.keys(languageLabs).map((k) => <button key={k} type="button" className="filter" aria-pressed={lang === k} onClick={() => setLang(k)}>{k}</button>)}</div>
      <Stagger key={lang} className="list">
        {languageLabs[lang].map((x, k) => <Item key={k}><Predict n={k + 1} lab={x} lang={lang} /></Item>)}
      </Stagger>
    </div>
  );
}

function Predict({ n, lab, lang }) {
  const [guess, setGuess] = useState('');
  const [open, setOpen] = useState(false);
  const right = open && normalize(guess) === normalize(lab.output);
  return (
    <div className="card" style={{ display: 'grid', gap: 10 }}>
      <div className="row"><b>{lang} · Program {n}</b>{open && guess && <span className={'pill ' + (right ? 'good' : '')}>{right ? 'You got it' : 'Compare below'}</span>}</div>
      <Code>{lab.body}</Code>
      <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
        <input className="input" style={{ flex: 1, minWidth: 180 }} value={guess} onChange={(e) => setGuess(e.target.value)} placeholder="What does it print?" aria-label={'Your prediction for program ' + n} />
        <button type="button" className="btn primary small" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide output' : 'Reveal output'}</button>
      </div>
      <AnimatePresence>{open && <motion.div className="answer" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}><p><b>Output:</b> <code>{lab.output}</code></p><p>{lab.why}</p></motion.div>}</AnimatePresence>
    </div>
  );
}

function LabDetail({ i }) {
  const { state, update } = useProgress();
  const [name, question, example, algorithm, pseudo, , cost] = labs[i];
  const info = programGuides[i];
  const chunks = partsFor(labs[i]);
  const solution = chunks.join('');
  const draft = state.drafts[i] || [];
  const [result, setResult] = useState(null); // {missing:[...]}
  const position = ordered.indexOf(i);
  const prev = ordered[position - 1], next = ordered[position + 1];
  const tests = runnableProgram(i, false).split('\n\n').at(-1);
  const passed = !!state.passed[i];
  const blanks = chunks.map((_, k) => k).filter((k) => k % 2);

  const setBlank = (k, v) => update((s) => { const d = [...(s.drafts[i] || [])]; d[k] = v; s.drafts[i] = d; });
  const check = () => {
    const missing = blanks.filter((k) => normalize(draft[k]) !== normalize(chunks[k])).map((k) => blanks.indexOf(k) + 1);
    setResult({ missing });
    if (!missing.length) update((s) => { if (!s.passed[i]) actAdd(s, 'lab', i, name); s.passed[i] = true; });
  };

  return (
    <div className="page">
      <p><Link href="/code" className="muted">← All programs</Link></p>
      <PageHero eyebrow={<><Icon name={patternIcon[info.group]} size={16} />{info.group} · Program {position + 1} of {labs.length}</>} title={name} art={passed ? <Badge icon="code" tier="gold" size={130} /> : <Mascot mood="think" size={150} />}>
        <p>{question}</p>
        {passed && <span className="pill good"><Icon name="check" size={14} />Expression checks passed</span>}
      </PageHero>

      <div className="lab-steps">
        <Block kind="concept" title="1 · Understand the question" icon="book"><p>{question}</p><p className="example-line">{example}</p></Block>
        <Block kind="example" title="2 · Choose an algorithm" icon="brain"><p>{algorithm}</p></Block>
        <Block kind="formula" title="3 · Trace the pseudocode" icon="map"><Code>{pseudo}</Code></Block>
        <Block kind="pitfall" title="Common trap" icon="shield"><p>{info.trap}</p><p className="muted"><b>Practise:</b> {info.practice}</p></Block>

        <Block kind="task" title="4 · Complete the Python" icon="code">
          <p>Fill each blank with the missing expression. Spacing does not matter. Your drafts save and sync as you type.</p>
          <pre className="code editor" aria-label="Fill-in code editor"><code>
            {chunks.map((part, k) => (k % 2
              ? <input key={k} spellCheck={false} autoComplete="off" className={'blank' + (result && result.missing.includes(blanks.indexOf(k) + 1) ? ' wrong' : result ? ' right' : '')} aria-label={'Expression ' + (blanks.indexOf(k) + 1)} placeholder={'expression ' + (blanks.indexOf(k) + 1)} value={draft[k] || ''} style={{ width: Math.max(10, (draft[k] || '').length + 2) + 'ch' }} onChange={(e) => setBlank(k, e.target.value)} />
              : <span key={k}>{part}</span>))}
          </code></pre>
          <div className="chips">
            <motion.button type="button" className="btn primary" whileTap={{ scale: 0.96 }} onClick={check}><Icon name="check" size={18} />Check expressions</motion.button>
          </div>
          <AnimatePresence>
            {result && (
              <motion.div className={'sheet ' + (result.missing.length ? 'bad' : 'good')} role="status" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <Mascot mood={result.missing.length ? 'oops' : 'cheer'} size={60} />
                <p>{result.missing.length ? 'Revisit expression ' + result.missing.join(' and ') + '. Compare it with the pseudocode, or open the line guide below.' : 'Every expression matches. +25 points toward your level. Now predict the edge cases below.'}</p>
              </motion.div>
            )}
          </AnimatePresence>
          <p className="muted" style={{ fontSize: '.85rem' }}>Checks compare your text with the reference, so a different correct solution may not match.</p>
        </Block>

        <Block kind="concept" title={'5 · Understand every line · ' + info.notes.length + ' lines'} icon="layers">
          <ol className="line-guide">
            {solution.split('\n').map((line, k) => <li key={k}><code>{line}</code><p>{info.notes[k]}</p></li>)}
          </ol>
        </Block>

        {sampleRuns[i] && <Block kind="example" title="Step through an example" icon="play"><Tracer i={i} solution={solution} /></Block>}

        <Block kind="formula" title="Complete solution and complexity" icon="star">
          <details className="code-details"><summary>Reveal the solution</summary><Code>{solution}</Code></details>
          <p>{cost}</p>
        </Block>

        <Block kind="task" title="6 · Test edge cases" icon="target">
          <p>Predict each result before running. An assertion stops the program if the answer differs; a clean run prints “Checks passed”.</p>
          <Code>{tests}</Code>
          <div className="chips">
            <button type="button" className="btn" onClick={() => download(name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.py', runnableProgram(i))}><Icon name="arrow" size={16} />Download annotated Python</button>
            <a className="btn" href="https://www.programiz.com/python-programming/online-compiler/" target="_blank" rel="noopener noreferrer"><Icon name="external" size={16} />Online Python editor</a>
          </div>
        </Block>

        <Block kind="concept" title="My notes" icon="pad">
          <textarea className="input" rows={3} value={state.studyNotes['lab' + i] || ''} onChange={(e) => update((s) => { s.studyNotes['lab' + i] = e.target.value; })} placeholder="Write the rule, your mistake and a new example…" aria-label="My notes" />
          <Link href={'/topic/technical/' + info.skill} className="muted">Related lesson · {strands.technical.items[info.skill]?.title} →</Link>
        </Block>
      </div>

      <div className="row" style={{ marginTop: 20 }}>
        {prev != null ? <Link href={'/code/' + prev} className="btn">← {labs[prev][0]}</Link> : <span />}
        {next != null ? <Link href={'/code/' + next} className="btn primary">{labs[next][0]} →</Link> : <Link href="/progress" className="btn primary">Review progress →</Link>}
      </div>
    </div>
  );
}

function Tracer({ i, solution }) {
  const run = sampleRuns[i];
  const [k, setK] = useState(0);
  const [line, vars, res, fn] = run.steps[k];
  const before = run.steps[k - 1];
  const last = k === run.steps.length - 1;
  const code = solution.split('\n');
  return (
    <div className="tracer">
      <p className="muted">This replay follows the reference solution for <code>{run.call}</code>. Watch the values before each line; recursion switches between calls.</p>
      <div className="row"><b>Step {k + 1} of {run.steps.length}</b><span className="count">{fn} · line {line}</span></div>
      <div className="bar"><motion.span animate={{ width: ((k + 1) / run.steps.length) * 100 + '%' }} /></div>
      <pre className="code trace-code">{code.map((c, n) => <div key={n} className={n === line - 1 ? 'hot' : ''}>{c || ' '}</div>)}</pre>
      <p>{programGuides[i].notes[line - 1]}</p>
      <dl className="vars" aria-live="polite">
        {vars.map(([key, value]) => {
          const changed = before && before[3] === fn && !before[1].some(([a, b]) => a === key && b === value);
          return <motion.div key={key + value} className={changed ? 'changed' : ''} initial={changed ? { scale: 0.9 } : false} animate={{ scale: 1 }}><dt>{key}</dt><dd>{value}</dd></motion.div>;
        })}
      </dl>
      {res !== null && <p className="pill good">{last ? 'Final result' : 'Return to caller'} <code>{res}</code></p>}
      <div className="chips">
        <button type="button" className="btn small" disabled={k === 0} onClick={() => setK(k - 1)}>← Back</button>
        <button type="button" className="btn small primary" onClick={() => setK(last ? 0 : k + 1)}>{last ? 'Replay' : 'Next step →'}</button>
        {!last && <button type="button" className="btn small" onClick={() => setK(run.steps.length - 1)}>See result</button>}
      </div>
    </div>
  );
}
