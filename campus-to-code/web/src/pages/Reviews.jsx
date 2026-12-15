import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { Chest, Mascot, PageHero } from '@/components/Illustrations';
import { Item, Stagger } from '@/components/Motion';
import { useProgress } from '@/lib/store';
import { stamp } from '@/lib/dates';
import { moduleById, topicTitle } from '@/lib/content';
import { dueTopics, review, MASTERED } from '@/lib/review';

const dayLabel = (d) => new Date(d * 86400000).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });

export default function Reviews() {
  const { state, ready, update } = useProgress();
  if (!ready) return <div className="page" aria-busy="true" />;
  const today = stamp();
  const due = dueTopics(state, today);
  const all = Object.entries(state.topicReviews || {}).filter(([, r]) => r?.stage);
  const upcoming = all.filter(([, r]) => r.stage < MASTERED && r.due > today).sort((a, b) => a[1].due - b[1].due);
  const mastered = all.filter(([, r]) => r.stage >= MASTERED).length;
  const week = Array.from({ length: 7 }, (_, n) => ({ day: today + n, count: n === 0 ? due.length : upcoming.filter(([, r]) => r.due === today + n).length }));
  return (
    <div className="page">
      <PageHero eyebrow={<><Icon name="refresh" size={16} />Spaced repetition</>} title="Reviews" art={due.length ? <Mascot mood="think" size={160} /> : <Chest open size={160} />}>
        <p>Completed topics return after 1, 3, 7 and 21 days. Recall them from memory, then open the topic to check. Four successful reviews make a topic mastered.</p>
        <div className="chips"><span className="pill accent">{due.length} due today</span><span className="pill">{upcoming.length} scheduled</span><span className="pill gold">{mastered} mastered</span></div>
      </PageHero>

      <div className="week-strip" aria-label="Reviews over the next 7 days">
        {week.map((w) => <div key={w.day} className={'week-day' + (w.day === today ? ' today' : '')}><span className="count">{w.day === today ? 'Today' : dayLabel(w.day).split(',')[0]}</span><b>{w.count}</b></div>)}
      </div>

      <h2 className="section-title">Due today</h2>
      {due.length ? (
        <Stagger className="list">
          {due.map((d) => {
            const [m] = d.key.split(':'), title = topicTitle(d.key);
            return (
              <Item key={d.key} className="card review-row">
                <span className="stat-tile tone-accent" style={{ width: 40, height: 40 }}><Icon name={moduleById[m]?.icon || 'book'} size={18} /></span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Link href={'/m/' + d.key.replace(':', '/')}><b>{title}</b></Link>
                  <p className="count">{moduleById[m]?.title} · review {d.stage} of 4{d.late > 0 ? ' · ' + d.late + ' day' + (d.late === 1 ? '' : 's') + ' late' : ''}</p>
                </div>
                <div className="chips">
                  <button type="button" className="btn small primary" onClick={() => review(update, d.key, title, true)}>Remembered</button>
                  <button type="button" className="btn small" onClick={() => review(update, d.key, title, false)}>Forgot</button>
                </div>
              </Item>
            );
          })}
        </Stagger>
      ) : (
        <div className="card empty-row"><Mascot mood="cheer" size={70} /><p className="muted">{all.length ? 'Nothing due. Your next review is ' + (upcoming[0] ? dayLabel(upcoming[0][1].due) : 'not scheduled') + '.' : 'No topics completed yet. Open any topic in Learn and mark it complete to start its review cycle.'}</p></div>
      )}

      {upcoming.length > 0 && (
        <>
          <h2 className="section-title">Coming up</h2>
          <div className="list">
            {upcoming.slice(0, 20).map(([key, r]) => (
              <Link key={key} href={'/m/' + key.replace(':', '/')} className="item"><span style={{ flex: 1 }}>{topicTitle(key)}</span><span className="count">{dayLabel(r.due)} · review {r.stage}/4</span></Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
