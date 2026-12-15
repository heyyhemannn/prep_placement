import { motion } from 'framer-motion';
import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { plan } from '@/lib/shared';
import { stamp, todayIndex, dateLabel } from '@/lib/dates';
import { dailyProblem, topicTitle } from '@/lib/content';
import { dueTopics } from '@/lib/review';
import { exams } from '@/lib/exams';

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
  const mixDone = state.scores?.['mix:' + stamp()] != null;
  // The nearest exam date you have set, if any.
  const next = exams.map((e) => { const v = state.live?.['exam:' + e.id]; const iso = typeof v === 'string' ? v : v?.value; return iso ? { e, days: Math.round((Date.parse(iso + 'T00:00:00+05:30') - Date.now()) / 86400000) } : null; }).filter((x) => x && x.days >= 0).sort((a, b) => a.days - b.days)[0];
  return (
    <motion.section className="card" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.5, delay: 0.2 }} style={{ display: 'grid', gap: 12 }}>
      <div className="row"><h2 style={{ fontSize: '1.2rem' }}>Also today</h2><Link href="/review" className="count">All reviews →</Link></div>
      <Link href="/review" className="item">
        <span className="stat-tile tone-accent" style={{ width: 36, height: 36 }}><Icon name="refresh" size={18} /></span>
        <span style={{ flex: 1 }}><b>{due.length ? due.length + ' topic review' + (due.length === 1 ? '' : 's') + ' due' : 'No reviews due'}</b><br /><span className="count">{due.length ? due.slice(0, 3).map((d) => topicTitle(d.key)).join(' · ') : 'Complete topics in Learn to schedule them'}</span></span>
      </Link>
      <Link href="/daily" className="item">
        <span className="stat-tile tone-accent" style={{ width: 36, height: 36 }}><Icon name={mixDone ? 'check' : 'zap'} size={18} /></span>
        <span style={{ flex: 1 }}><b>{mixDone ? 'Daily mix done' : 'Daily mix: 30 exam questions'}</b><br /><span className="count">10 quant · 10 reasoning · 5 verbal · 5 technical · 1 coding</span></span>
      </Link>
      <Link href={next ? '/exams/' + next.e.id : '/exams'} className="item">
        <span className="stat-tile tone-gold" style={{ width: 36, height: 36 }}><Icon name="target" size={18} /></span>
        <span style={{ flex: 1 }}><b>{next ? next.e.title + ' in ' + next.days + ' day' + (next.days === 1 ? '' : 's') : 'Exam tracks'}</b><br /><span className="count">{next ? 'Readiness, weak topics and your plan' : 'Set your TCS NQT or Deloitte NLA date for a countdown plan'}</span></span>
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
