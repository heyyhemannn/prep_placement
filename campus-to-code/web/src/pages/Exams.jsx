import { useParams } from 'react-router-dom';
import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { Badge, Mascot, PageHero } from '@/components/Illustrations';
import { Item, Stagger } from '@/components/Motion';
import { useProgress } from '@/lib/store';
import { topicTitle } from '@/lib/content';
import { examById, examNote, examPlan, exams, examUpdated, readiness, SOURCES_URL } from '@/lib/exams';

const pct = (x) => (x == null ? '—' : Math.round(x * 100) + '%');
const dateKey = (id) => 'exam:' + id;
const examDate = (state, id) => { const v = state.live?.[dateKey(id)]; return typeof v === 'string' ? v : v?.value || ''; };
const daysTo = (iso) => (iso ? Math.round((Date.parse(iso + 'T00:00:00+05:30') - Date.now()) / 86400000) : null);

export default function Exams() {
  const { id } = useParams();
  const { ready } = useProgress();
  if (!ready) return <div className="page" aria-busy="true" />;
  return id ? <Track exam={examById[id]} /> : <Tracks />;
}

function Tracks() {
  const { state } = useProgress();
  return (
    <div className="page">
      <PageHero eyebrow={<><Icon name="target" size={16} />Exam tracks</>} title="TCS NQT and Deloitte NLA" art={<Badge icon="target" tier="gold" size={140} />}>
        <p>Each track mirrors the reported test pattern: section timers, question counts and the topics that matter most. {examNote}</p>
        <div className="chips"><Link href="/daily" className="btn primary"><Icon name="zap" size={16} />Today’s daily mix</Link><a className="btn small" href={SOURCES_URL} target="_blank" rel="noopener noreferrer">Sources, updated {examUpdated}<Icon name="external" size={14} /></a></div>
      </PageHero>
      <Stagger className="dir-grid">
        {exams.map((e) => {
          const r = readiness(state, e), d = daysTo(examDate(state, e.id));
          const q = e.parts.flatMap((p) => p.sections).reduce((n, s) => n + s.questions, 0), m = e.parts.flatMap((p) => p.sections).reduce((n, s) => n + s.minutes, 0);
          return (
            <Item key={e.id} as={Link} href={'/exams/' + e.id} className="card dir-card">
              <div className="row"><span className="stat-tile tone-accent" style={{ width: 40, height: 40 }}><Icon name="target" size={20} /></span>{d != null && d >= 0 && <span className="pill gold">{d} days left</span>}</div>
              <h3>{e.title}</h3>
              <p className="muted">{q} questions · {m} minutes · {e.negativeMarking ? 'negative marking' : 'no negative marking'}</p>
              <div className="row"><span className="count">Coverage {pct(r.coverage)}</span><span className="count">Accuracy {pct(r.accuracy)}</span><span className="count">Readiness {r.score ?? '—'}</span></div>
            </Item>
          );
        })}
      </Stagger>
    </div>
  );
}

function Track({ exam }) {
  const { state, update } = useProgress();
  if (!exam) return <div className="page"><p className="card">Unknown exam. <Link href="/exams">All exam tracks</Link></p></div>;
  const r = readiness(state, exam);
  const date = examDate(state, exam.id);
  const plan = examPlan(state, exam, date);
  const setDate = (v) => update((s) => { s.live[dateKey(exam.id)] = v; });
  return (
    <div className="page">
      <p><Link href="/exams" className="muted">← Exam tracks</Link></p>
      <PageHero eyebrow={<><Icon name="target" size={16} />Exam readiness</>} title={exam.title} art={r.score != null && r.score >= 70 ? <Badge icon="trophy" tier="gold" size={140} /> : <Mascot mood="think" size={150} />}>
        <p>{exam.summary}</p>
        <div className="chips">
          {exam.parts.map((p) => <Link key={p.id} href={'/exams/' + exam.id + '/mock/' + p.id} className="btn small"><Icon name="clock" size={16} />{p.title} mock</Link>)}
          {exam.parts.length > 1 && <Link href={'/exams/' + exam.id + '/mock/all'} className="btn primary small"><Icon name="play" size={16} />Full-length mock</Link>}
          {exam.parts.length === 1 && <Link href={'/exams/' + exam.id + '/mock/' + exam.parts[0].id} className="btn primary small"><Icon name="play" size={16} />Start full mock</Link>}
        </div>
      </PageHero>

      <section className="readiness">
        <div className="card ready-score">
          <span className="count">Readiness</span>
          <b className="big">{r.score ?? '—'}</b>
          <p className="count">{r.score == null ? 'Answer at least 20 exam questions in mocks or the daily mix to see a score (' + r.answered + ' so far).' : '40% topic coverage + 40% accuracy + 20% speed against the exam’s pace.'}</p>
        </div>
        <div className="card"><span className="count">Topic coverage</span><b className="big">{pct(r.coverage)}</b><p className="count">{r.done} of {r.topics} exam topics marked complete</p></div>
        <div className="card"><span className="count">Accuracy</span><b className="big">{pct(r.accuracy)}</b><p className="count">{r.answered} question{r.answered === 1 ? '' : 's'} answered in the last 45 days</p></div>
        <div className="card"><span className="count">Speed</span><b className="big">{pct(r.speed)}</b><p className="count">100% = at or faster than exam pace</p></div>
      </section>

      <h2 className="section-title">Sections</h2>
      <div className="card table-wrap">
        <table className="cmp-table">
          <thead><tr><th scope="col">Section</th><th scope="col">Pattern</th><th scope="col">Your accuracy</th><th scope="col">Your pace</th></tr></thead>
          <tbody>
            {exam.parts.flatMap((p) => p.sections.map((s) => {
              const st = r.sections.find((x) => x.id === s.id && x.part === p.id);
              return (
                <tr key={p.id + s.id}>
                  <th scope="row">{s.title}<br /><span className="count">{p.title}{s.confidence !== 'high' ? ' · ' + s.confidence + ' confidence' : ''}</span></th>
                  <td>{s.questions} {s.kind === 'coding' ? 'problems' : 'Q'} · {s.minutes} min</td>
                  <td>{st ? pct(st.accuracy) + (st.total ? ' of ' + st.total : '') : 'Solve in Problems'}</td>
                  <td>{st?.perQuestion ? Math.round(st.perQuestion) + 's vs ' + Math.round(st.target) + 's' : '—'}</td>
                </tr>
              );
            }))}
          </tbody>
        </table>
      </div>

      <div className="grid-2" style={{ marginTop: 18 }}>
        <section className="card" style={{ display: 'grid', gap: 8 }}>
          <h3>Weak topics</h3>
          {r.weak.length ? r.weak.map((w) => <Link key={w.key} href={'/m/' + w.key.replace(':', '/')} className="item"><span style={{ flex: 1 }}>{topicTitle(w.key)}</span><span className="count">{Math.round(w.acc * 100)}% of {w.total}</span></Link>)
            : <p className="muted">Topics where you score under 60% (with at least 3 answers) appear here.</p>}
        </section>
        <section className="card" style={{ display: 'grid', gap: 10 }}>
          <h3>Exam date</h3>
          <label className="field">Your {exam.title} date<input className="input" type="date" value={date} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setDate(e.target.value)} /></label>
          {plan.daysLeft != null ? <p><b>{plan.daysLeft} days left.</b> {plan.total} hours of open exam topics → about {plan.perDay} h a day, Tier A first, with the last 3 days kept for full mocks.</p> : <p className="muted">Set the date to get a day-by-day plan that front-loads Tier A topics and shrinks to fit the time left.</p>}
          {plan.dropped.length > 0 && <p className="notice">Not enough days for everything at 4 h a day: {plan.dropped.length} less frequently asked Tier B topics are left out. Tier A topics always stay.</p>}
          {!plan.fits && <p className="notice">Even Tier A alone needs {plan.days.length} study days. Start with the daily mix and the highest-weight topics.</p>}
        </section>
      </div>

      <h2 className="section-title">Study plan</h2>
      {plan.days.length ? (
        <div className="list">
          {plan.days.slice(0, 7).map((d, n) => (
            <div key={n} className="item plan-day">
              <span className="pill">{n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : 'Day ' + (n + 1)}</span>
              <span className="chips" style={{ flex: 1 }}>{d.map((t) => <Link key={t.key} href={'/m/' + t.key.replace(':', '/')} className={'pill tier-' + t.meta.tier}>{t.meta.tier} · {t.title} · {t.meta.hours}h</Link>)}</span>
            </div>
          ))}
          {plan.days.length > 7 && <p className="count">…and {plan.days.length - 7} more study days. The plan recalculates as you complete topics.</p>}
        </div>
      ) : <div className="card empty-row"><Mascot mood="cheer" size={64} /><p className="muted">{r.topics ? 'Every exam topic is complete. Keep the daily mix and full mocks going.' : 'Topic metadata is missing, so no plan can be made. Rebuild the content index.'}</p></div>}
      <p className="count" style={{ marginTop: 16 }}>Tier A: exam-critical, practise for speed. Tier B: strong concepts. Tier C: interview depth. Tiers and frequency weights are editorial estimates from the reported patterns. <a href={SOURCES_URL} target="_blank" rel="noopener noreferrer">Sources</a></p>
    </div>
  );
}
