import { useParams } from 'react-router-dom';
import { useState } from 'react';
import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { PageHero } from '@/components/Illustrations';
import { Item, Stagger } from '@/components/Motion';
import { Block, Code, LessonCard, Quiz, RevealAnswer, VideoLink } from '@/components/Study';
import { SubjectArt } from './Learn';
import { useProgress } from '@/lib/store';
import { fix, subjectByKey, subjectItems } from '@/lib/directory';
import { arithmetic, courses, foundations, learningPath, mlVideos, quickMap, quickRules, strands, subjectPractice } from '@/lib/shared';

export default function Subject() {
  const { key } = useParams();
  const s = subjectByKey[key];
  const { state, ready } = useProgress();
  const [tab, setTab] = useState('');
  if (!s) return <div className="page"><p className="card">That subject does not exist. <Link href="/learn">Back to Learn</Link></p></div>;
  if (!ready) return <div className="page" aria-busy="true" />;
  const items = subjectItems(s);
  const done = items.filter((x) => state.studied[x.key]).length;
  const units = s.course ? courses[s.course] || [] : [];
  const f = s.cs ? foundations[s.course] : null;
  const pitfalls = f ? String(f[4] || '').split('|') : [];
  const tabs = [
    s.strand && ['topics', 'Topics · ' + strands[s.strand].items.length],
    units.length && ['units', (s.cs ? 'Lessons' : 'Practice units') + ' · ' + units.length],
    s.methods && ['methods', 'Methods · ' + arithmetic.length],
    s.methods && ['formulas', 'Formula sheet · ' + quickRules.length],
    s.ml && ['ml', 'Lessons · ' + learningPath.length],
  ].filter(Boolean);
  const current = tab || tabs[0][0];

  return (
    <div className="page">
      <p><Link href="/learn" className="muted">← All subjects</Link></p>
      <PageHero eyebrow={<><Icon name="book" size={16} />Subject</>} title={s.title} art={<SubjectArt art={s.art} size={190} />}>
        <p>{s.blurb}</p>
        <div className="row" style={{ maxWidth: 440 }}><div className="bar good" style={{ flex: 1 }}><span style={{ width: (done / items.length) * 100 + '%' }} /></div><span className="count">{done} / {items.length}</span></div>
      </PageHero>

      {f && (
        <section className="grid-2">
          <div className="stack">
            <Block kind="concept" title="How it started" icon="clock"><p>{f[0]}</p></Block>
            <Block kind="example" title="The mental model" icon="brain"><p>{f[1]}</p></Block>
          </div>
          <Block kind="task" title="Try it in Python" icon="code"><Code>{f[2]}</Code><p>{f[3]}</p></Block>
        </section>
      )}

      {tabs.length > 1 && (
        <div className="filters" role="tablist" aria-label="Sections">
          {tabs.map(([k, label]) => <button key={k} type="button" role="tab" aria-selected={current === k} className="filter" aria-pressed={current === k} onClick={() => setTab(k)}>{label}</button>)}
        </div>
      )}

      {current === 'topics' && (
        <Stagger className="topics" key="topics">
          {strands[s.strand].items.map((it, i) => {
            const studied = !!state.studied[s.strand + i];
            return (
              <Item key={i}>
                <Link href={'/topic/' + s.strand + '/' + i} className="dir-card" style={studied ? { borderColor: 'var(--good)' } : {}}>
                  <div className="row"><span className="unit-num" style={studied ? { background: 'var(--good)', color: '#fff' } : {}}>{studied ? <Icon name="check" size={18} /> : i + 1}</span><Icon name="arrow" size={18} /></div>
                  <h3>{it.title}</h3>
                  <p>{it.note}</p>
                </Link>
              </Item>
            );
          })}
        </Stagger>
      )}

      {current === 'units' && (
        <div className="list" key="units">
          {units.map((u, i) => (
            <LessonCard key={u.id} n={i + 1} id={u.id} title={u.title} subtitle={u.method.slice(0, 90) + (u.method.length > 90 ? '…' : '')}>
              <Block kind="concept" title="Method" icon="target"><p>{u.method}</p></Block>
              <Block kind="example" title="Worked example" icon="sparkles"><p>{u.worked}</p></Block>
              {pitfalls[i] && <Block kind="pitfall" title="Common mistake" icon="shield"><p>{pitfalls[i]}</p></Block>}
              <Block kind="task" title="Check yourself" icon="check"><Quiz id={u.id} context={u.context} question={u.prompt} answer={u.answer} others={u.others} why={u.method} /></Block>
              {subjectPractice[s.course]?.[i] && <Block kind="task" title="Practice on paper" icon="book"><p>{subjectPractice[s.course][i]}</p></Block>}
              {u.video && <VideoLink id={u.video[0]} title={u.video[1]} />}
            </LessonCard>
          ))}
        </div>
      )}

      {current === 'methods' && (
        <div className="list" key="methods">
          {arithmetic.map((m, i) => (
            <LessonCard key={i} n={i + 1} id={'quantPath' + i} title={m[0]} subtitle={m[4]}>
              <Block kind="concept" title="Concept" icon="brain"><p>{m[1]}</p></Block>
              <Block kind="formula" title="Formula" icon="percent"><p>{m[4]}</p></Block>
              <Block kind="example" title="Worked example" icon="sparkles"><p>{m[2]}</p></Block>
              <Block kind="pitfall" title="Common mistake" icon="shield"><p>{m[3]}</p></Block>
              <Block kind="task" title="Your turn" icon="target"><p>{m[5]}</p><RevealAnswer>{m[6]}</RevealAnswer></Block>
            </LessonCard>
          ))}
        </div>
      )}

      {current === 'formulas' && (
        <Stagger className="topics" key="formulas">
          {quickRules.map(([title, formula, how], i) => (
            <Item key={i} className="card" style={{ display: 'grid', gap: 8 }}>
              <b>{title}</b>
              <p className="block formula" style={{ padding: '10px 12px', fontFamily: 'ui-monospace, monospace', fontWeight: 700 }}>{formula}</p>
              <p className="muted" style={{ fontSize: '.9rem' }}>{how}</p>
            </Item>
          ))}
        </Stagger>
      )}

      {current === 'ml' && (
        <div className="list" key="ml">
          {learningPath.map((m, i) => (
            <LessonCard key={i} n={i + 1} id={'ml' + i} title={m[0]} subtitle={fix(m[4])}>
              <Block kind="concept" title="Concept" icon="brain"><p>{m[1]}</p></Block>
              <Block kind="example" title="Real example" icon="sparkles"><p>{m[2]}</p></Block>
              <Block kind="formula" title="Key expression" icon="percent"><p>{fix(m[4])}</p></Block>
              <Block kind="pitfall" title="Common mistake" icon="shield"><p>{m[3]}</p></Block>
              <Block kind="task" title="Python experiment" icon="code"><Code>{m[5]}</Code></Block>
              <Block kind="task" title="Exercise" icon="target"><p>{fix(m[6])}</p></Block>
              {mlVideos[i] && <VideoLink id={mlVideos[i][0]} title={mlVideos[i][1]} />}
            </LessonCard>
          ))}
        </div>
      )}
    </div>
  );
}
