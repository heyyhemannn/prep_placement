import { motion } from 'framer-motion';
import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { plan } from '@/lib/shared';
import { stamp, todayIndex, dateLabel } from '@/lib/dates';
import { dailyProblem, topicTitle } from '@/lib/content';
import { dueTopics } from '@/lib/review';

// Today's extra work: due reviews, the problem of the day, and a catch-up plan when plan days were missed.
export function missedDays(state) {
  const t = todayIndex();
  return plan.slice(0, Math.max(0, t)).filter((d) => d.mode !== 'rest' && !state.completed[d.date]);
}

export default function DailyBoard({ state }) {
  const due = dueTopics(state, stamp());
  const p = dailyProblem(stamp());
  const solved = p && state.solved?.[p.id]?.status === 'solved';
  const missed = missedDays(state);
  // Spread missed days over the next week: at most two catch-up days alongside each new day.
  const catchUp = missed.slice(-6);
  return (
    <motion.section className="card" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.5, delay: 0.2 }} style={{ display: 'grid', gap: 12 }}>
      <div className="row"><h2 style={{ fontSize: '1.2rem' }}>Also today</h2><Link href="/review" className="count">All reviews →</Link></div>
      <Link href="/review" className="item">
        <span className="stat-tile tone-accent" style={{ width: 36, height: 36 }}><Icon name="refresh" size={18} /></span>
        <span style={{ flex: 1 }}><b>{due.length ? due.length + ' topic review' + (due.length === 1 ? '' : 's') + ' due' : 'No reviews due'}</b><br /><span className="count">{due.length ? due.slice(0, 3).map((d) => topicTitle(d.key)).join(' · ') : 'Complete topics in Learn to schedule them'}</span></span>
      </Link>
      {p && (
        <Link href={'/problems/' + p.id} className="item">
          <span className="stat-tile tone-gold" style={{ width: 36, height: 36 }}><Icon name={solved ? 'check' : 'code'} size={18} /></span>
          <span style={{ flex: 1 }}><b>Problem of the day: {p.title}</b><br /><span className="count">{p.difficulty} · {p.pattern}{solved ? ' · solved' : ''}</span></span>
        </Link>
      )}
      {catchUp.length > 0 && (
        <div className="catch-up">
          <p><b>Catch-up plan.</b> {missed.length} plan day{missed.length === 1 ? '' : 's'} missed. Do today’s day first, then one or two of these each day, newest first:</p>
          <div className="chips">{catchUp.reverse().map((d) => <Link key={d.date} href="/plan" className="pill">Day {d.i + 1} · {dateLabel(d.date)}</Link>)}</div>
        </div>
      )}
    </motion.section>
  );
}
