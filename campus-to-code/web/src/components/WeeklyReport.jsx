import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { actDays, actIndia } from '@/lib/shared';
import { modules } from '@/lib/content';
import { moduleMastery } from '@/lib/review';

const day = (offset) => actIndia(Date.now() - offset * 86400000);

// The last 7 days against the 7 before, counted from the same activity records every device syncs.
export default function WeeklyReport({ state }) {
  const days = actDays(state);
  const sum = (from, to) => {
    const r = { minutes: 0, topic: 0, review: 0, problem: 0, mock: 0, active: 0 };
    for (let i = from; i < to; i++) {
      const d = days[day(i)];
      if (!d) continue;
      r.minutes += d.minutes; if (d.items.length) r.active++;
      for (const it of d.items) if (it.k in r) r[it.k]++;
    }
    return r;
  };
  const now = sum(0, 7), before = sum(7, 14);
  const quiz = Object.values(state.topicQuiz || {}).reduce((a, q) => ({ right: a.right + (q?.right || 0), total: a.total + (q?.total || 0) }), { right: 0, total: 0 });
  const rows = [
    ['Active days', now.active, before.active, 'flame'],
    ['Focus minutes', now.minutes, before.minutes, 'clock'],
    ['Topics completed', now.topic, before.topic, 'check'],
    ['Reviews done', now.review, before.review, 'refresh'],
    ['Problems solved', now.problem, before.problem, 'code'],
    ['Mock tests', now.mock, before.mock, 'target'],
  ];
  const mastery = modules.map((m) => [m, moduleMastery(state, m)]);
  return (
    <section className="grid-2" style={{ marginTop: 20 }}>
      <div className="card" style={{ display: 'grid', gap: 10 }}>
        <div className="row"><h2 style={{ fontSize: '1.15rem' }}>This week</h2><span className="count">vs the week before</span></div>
        {rows.map(([label, a, b, icon]) => (
          <div key={label} className="row">
            <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Icon name={icon} size={18} />{label}</span>
            <span><b>{a}</b> <span className={'count trend ' + (a > b ? 'up' : a < b ? 'down' : '')}>{a > b ? '▲' : a < b ? '▼' : '='} {b}</span></span>
          </div>
        ))}
        <p className="count">Syllabus practice accuracy (best attempts): {quiz.total ? Math.round((quiz.right / quiz.total) * 100) + '% of ' + quiz.total : 'no practice yet'}</p>
      </div>
      <div className="card" style={{ display: 'grid', gap: 10 }}>
        <h2 style={{ fontSize: '1.15rem' }}>Topic mastery</h2>
        <p className="count">Completing a topic gives 40%, its practice score up to 30%, and passed reviews the last 30%.</p>
        {mastery.map(([m, p]) => (
          <Link key={m.id} href={'/m/' + m.id} className="mastery-row">
            <span>{m.title}</span>
            <div className="bar"><span style={{ width: p + '%' }} /></div>
            <span className="count">{p}%</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
