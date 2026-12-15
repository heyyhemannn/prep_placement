import { useMemo, useState } from 'react';
import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { Mascot, PageHero } from '@/components/Illustrations';
import { useProgress } from '@/lib/store';
import { stamp } from '@/lib/dates';
import { dailyProblem, problemIndex, topicTitle } from '@/lib/content';

const diffs = ['easy', 'medium', 'hard'];
const diffTone = { easy: 'good', medium: 'accent', hard: 'gold' };

export default function Problems() {
  const { state, ready } = useProgress();
  const [diff, setDiff] = useState('all');
  const [status, setStatus] = useState('all');
  const [topic, setTopic] = useState('all');
  const [q, setQ] = useState('');
  const topics = useMemo(() => [...new Set(problemIndex.map((p) => p.topic))], []);
  if (!ready) return <div className="page" aria-busy="true" />;
  const st = (p) => state.solved?.[p.id]?.status || 'new';
  const daily = dailyProblem(stamp());
  const solvedBy = (d) => problemIndex.filter((p) => p.difficulty === d && st(p) === 'solved').length;
  const list = problemIndex.filter((p) =>
    (diff === 'all' || p.difficulty === diff) && (topic === 'all' || p.topic === topic) &&
    (status === 'all' || (status === 'bookmarked' ? state.bookmarks?.['p:' + p.id] : status === 'unsolved' ? st(p) !== 'solved' : st(p) === status)) &&
    (!q || (p.title + ' ' + p.pattern + ' ' + topicTitle(p.topic)).toLowerCase().includes(q.toLowerCase())));
  return (
    <div className="page">
      <PageHero eyebrow={<><Icon name="code" size={16} />Coding practice</>} title="Problems" art={<Mascot mood="think" size={160} />}>
        <p>{problemIndex.length} original problems with hidden tests. Write Python or JavaScript and run it in your browser, or C, C++ and Java on the free Judge0 service.</p>
        <div className="chips">{diffs.map((d) => <span key={d} className={'pill ' + diffTone[d]}>{d} {solvedBy(d)} / {problemIndex.filter((p) => p.difficulty === d).length}</span>)}</div>
      </PageHero>

      {daily && (
        <Link href={'/problems/' + daily.id} className="card quest-next" style={{ textDecoration: 'none', color: 'var(--ink)' }}>
          <span className="stat-tile tone-gold"><Icon name="sparkles" /></span>
          <div style={{ flex: 1, minWidth: 200 }}><p className="eyebrow">Problem of the day</p><h2 style={{ fontSize: '1.25rem' }}>{daily.title}</h2><p className="count">{daily.pattern} · {daily.difficulty}{st(daily) === 'solved' ? ' · solved' : ''}</p></div>
          <span className="btn primary">{st(daily) === 'solved' ? 'Solve again' : 'Solve'}<Icon name="arrow" size={18} /></span>
        </Link>
      )}

      <div className="filter-bar">
        <label className="search-field" style={{ marginTop: 0, flex: 1, minWidth: 220 }}><Icon name="search" size={18} /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title or pattern" aria-label="Search problems" /></label>
        <select className="input" style={{ width: 'auto' }} value={topic} onChange={(e) => setTopic(e.target.value)} aria-label="Topic"><option value="all">All topics</option>{topics.map((t) => <option key={t} value={t}>{topicTitle(t)}</option>)}</select>
      </div>
      <div className="filters" role="group" aria-label="Difficulty" style={{ marginTop: 10 }}>{['all', ...diffs].map((d) => <button key={d} type="button" className="filter" aria-pressed={diff === d} onClick={() => setDiff(d)}>{d === 'all' ? 'All levels' : d}</button>)}</div>
      <div className="filters" role="group" aria-label="Status" style={{ marginTop: 8 }}>{['all', 'unsolved', 'attempted', 'solved', 'bookmarked'].map((s) => <button key={s} type="button" className="filter" aria-pressed={status === s} onClick={() => setStatus(s)}>{s}</button>)}</div>

      <p className="count" style={{ margin: '14px 0 8px' }}>{list.length} problem{list.length === 1 ? '' : 's'}</p>
      {list.length ? (
        <div className="list">
          {list.map((p) => (
            <Link key={p.id} href={'/problems/' + p.id} className="item problem-row">
              <span className={'dot ' + st(p)} aria-label={st(p)} />
              <span style={{ flex: 1, minWidth: 0 }}><b>{p.title}</b><br /><span className="count">{p.pattern} · {topicTitle(p.topic)}</span></span>
              {state.bookmarks?.['p:' + p.id] && <Icon name="star" size={16} />}
              <span className={'pill ' + diffTone[p.difficulty]}>{p.difficulty}</span>
            </Link>
          ))}
        </div>
      ) : <div className="card empty-row"><Mascot mood="sleepy" size={64} /><p className="muted">{problemIndex.length ? 'No problems match these filters.' : 'Problems are being added. Check back after the next update.'}</p></div>}
    </div>
  );
}
