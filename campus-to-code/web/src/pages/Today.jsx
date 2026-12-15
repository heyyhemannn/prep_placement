import Link from '@/components/Link';
import { motion } from 'framer-motion';
import Icon from '@/components/Icon';
import Timer from '@/components/Timer';
import News from '@/components/News';
import { HeroArt } from '@/components/Art';
import Coach from '@/components/Coach';
import DailyBoard from '@/components/DailyBoard';
import { Chest, CourseArt, Flame, Scene } from '@/components/Illustrations';
import { Item, Reveal, Stagger } from '@/components/Motion';
import { goalProgress, greeting, profileOf } from '@/lib/coach';
import { useProgress, rankStats, studyStreak, activityToday } from '@/lib/store';
import { plan, phases, strands, skillCourses, skillOrder, skillUnlocked, skillLessons, skillMaxLevel } from '@/lib/shared';
import { todayIndex, dateLabel } from '@/lib/dates';

const rise = (i) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.05 * i, duration: 0.4, ease: [0.2, 0.8, 0.2, 1] } });

function nextSkill(skills) {
  for (const [course, ids] of skillOrder) {
    const open = skillUnlocked(skills, course);
    const id = ids.find((x) => open.has(x) && !(skills[x]?.level > 0));
    if (id) return { id, course };
  }
  const [course, ids] = skillOrder[0];
  return { id: ids.find((x) => (skills[x]?.level || 0) < skillMaxLevel) || ids[0], course };
}

export default function Today() {
  const { state, ready, update } = useProgress();
  if (!ready) return <div className="page" aria-busy="true"><div className="card" style={{ minHeight: 280 }} /></div>;

  const i = todayIndex();
  const d = plan[i];
  const rest = d.mode === 'rest';
  const focus = rest ? 'Rest day' : d.mode === 'light' ? 'Light review' : strands.technical.items[d.tech].title;
  const { points, level, into, finished } = rankStats(state);
  const streak = studyStreak(state);
  const { day, streaks } = activityToday(state);
  const items = day?.items || [];
  const cardsToday = items.filter((x) => x.k === 'card').length;
  const lessonsToday = items.filter((x) => x.k === 'skill' || x.k === 'daily').length;
  const minutesToday = day?.minutes || 0;
  const studied = Object.entries(strands).reduce((n, [key, g]) => n + g.items.filter((_, j) => state.studied[key + j]).length, 0);
  const topics = Object.values(strands).reduce((n, g) => n + g.items.length, 0);
  const tries = Object.values(state.history || {}).reduce((a, v) => [a[0] + (v?.correct || 0), a[1] + (v?.total || 0)], [0, 0]);
  const totalStudy = plan.filter((x) => x.mode !== 'rest').length;
  const done = Boolean(state.completed[d.date]);
  const next = nextSkill(state.skills);
  const lesson = skillLessons[next.id];
  const courseTitle = skillCourses.find((c) => c.key === next.course)?.title;

  // Daily quests are read from today's activity log, so they tick on every device and never pay twice.
  const quests = [
    { label: 'Review 8 flashcards', detail: Math.min(cardsToday, 8) + ' / 8 reviewed', done: cardsToday >= 8, href: '/cards', pct: cardsToday / 8, icon: 'layers' },
    { label: 'Finish one skill lesson', detail: lessonsToday ? 'Done · ' + lessonsToday + ' today' : lesson?.title || 'Any lesson', done: lessonsToday > 0, href: '/skills', pct: lessonsToday ? 1 : 0, icon: 'zap' },
    { label: 'Focus for 25 minutes', detail: Math.min(minutesToday, 25) + ' / 25 min', done: minutesToday >= 25, href: '/#timer', pct: minutesToday / 25, icon: 'clock' },
  ];
  const questsDone = quests.filter((q) => q.done).length;
  const first = i - (i % 7);
  const week = plan.slice(first, first + 7);

  const goal = goalProgress(state);
  const profile = profileOf(state);
  const stats = [
    { icon: 'flame', tone: 'tone-gold', label: 'Study streak', value: streak + (streak === 1 ? ' day' : ' days'), note: 'longest active run ' + streaks.longest + ' days', pct: Math.min(1, streak / 7), bar: 'gold' },
    { icon: 'target', tone: goal.met ? 'tone-good' : 'tone-blue', label: 'Daily goal', value: goal.minutes + ' / ' + goal.goal + ' min', note: goal.met ? 'reached today' : minutesToday + ' min on the timer today', pct: goal.pct, bar: goal.met ? 'good' : '' },
    { icon: 'book', tone: 'tone-good', label: 'Topics studied', value: studied + ' / ' + topics, note: 'marked studied in the library', pct: studied / topics, bar: 'good' },
    { icon: 'check', tone: 'tone-blue', label: 'Quiz accuracy', value: tries[1] ? Math.round((tries[0] / tries[1]) * 100) + '%' : '—', note: tries[1] ? tries[0] + ' of ' + tries[1] + ' correct' : 'finish a quiz to see this' },
  ];

  return (
    <div className="page">
      <motion.section className="hero" {...rise(0)}>
        <div className="hero-copy">
          <p className="muted" style={{ fontWeight: 650 }}>{greeting()}{profile?.name ? ', ' + profile.name.trim().split(/\s+/)[0] : ''}</p>
          <p className="eyebrow"><Icon name="map" size={16} />Day {i + 1} of 90 · {phases[d.phase]?.[1] || d.event}</p>
          <h1>{focus}</h1>
          <div className="meta"><span><Icon name="clock" size={16} /> {rest ? 'Recharge today' : d.minutes + ' min session'}</span><span>{dateLabel(d.date)}</span></div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link className="btn primary big" href={rest ? '/plan' : '/skills'}>{rest ? 'See the plan' : 'Start today’s quest'}<Icon name="arrow" size={18} /></Link>
            {!rest && <button type="button" className="btn big" aria-pressed={done} onClick={() => update((s) => { s.completed[d.date] = !s.completed[d.date]; })}>{done ? <><Icon name="check" size={18} />Session done</> : 'Mark session done'}</button>}
          </div>
          <div style={{ width: 'min(100%, 460px)', display: 'grid', gap: 8 }}>
            <div className="hero-kpis">
              <span className="kpi"><Icon name="star" size={16} />Level {level} · {points} XP</span>
              <span className="kpi"><Icon name="flame" size={16} />{streak}-day streak</span>
              <span className="kpi"><Icon name="map" size={16} />{Math.round((finished / totalStudy) * 100)}% of the route</span>
            </div>
            <div className="bar gold" role="progressbar" aria-label={'XP towards level ' + (level + 1)} aria-valuenow={into} aria-valuemin={0} aria-valuemax={200}><motion.span initial={{ width: 0 }} animate={{ width: (into / 2) + '%' }} transition={{ duration: 0.9, ease: 'easeOut' }} /></div>
            <span className="muted" style={{ fontSize: '.8rem' }}>{200 - into} XP to level {level + 1}</span>
          </div>
        </div>
        <div className="hero-side">
          <HeroArt progress={finished / totalStudy} />
          <GoalMeter goal={goal} />
        </div>
      </motion.section>

      <Stagger as="section" className="stats" aria-label="Today at a glance">
        {stats.map((s, k) => (
          <Item key={s.label} className="stat">
            <span className={'stat-tile ' + s.tone}><Icon name={s.icon} size={22} /></span>
            <span><small>{s.label}</small><b>{s.value}</b><em>{s.note}</em>{s.pct != null && <span className={'bar mini ' + (s.bar || '')} aria-hidden="true"><motion.span initial={{ width: 0 }} animate={{ width: Math.min(100, s.pct * 100) + '%' }} transition={{ duration: 0.9, delay: 0.2 }} /></span>}</span>
          </Item>
        ))}
      </Stagger>

      <div className="grid-2">
        <div className="stack">
          {!profile && (
            <motion.section className="card row" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.5, delay: 0.16, ease: [0.2, 0.8, 0.2, 1] }} style={{ background: 'var(--accent-soft)', borderColor: 'transparent' }}>
              <span><b>Make the plan yours</b><br /><span className="muted">Set your name, target role, daily goal and reminder times. Takes 30 seconds.</span></span>
              <Link className="btn primary" href="/welcome">Personalise</Link>
            </motion.section>
          )}
          <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.5, delay: 0.2, ease: [0.2, 0.8, 0.2, 1] }}><Coach state={state} /></motion.div>
          <DailyBoard state={state} />
          <motion.section className="card" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.5, delay: 0.2, ease: [0.2, 0.8, 0.2, 1] }} style={{ display: 'grid', gap: 12 }}>
            <div className="row"><h2 style={{ fontSize: '1.2rem' }}>Daily quests</h2><span className="pill gold">{questsDone} / 3 done</span></div>
            {quests.map((q) => {
              const inner = (
                <>
                  <span className={'stat-tile ' + (q.done ? 'tone-good' : 'tone-gold')} style={{ width: 42, height: 42 }}>{q.done ? <Icon name="check" size={20} strokeWidth={3} /> : <Icon name={q.icon} size={20} />}</span>
                  <span className="qtext"><b>{q.label}</b><small>{q.detail}</small><span className={'bar quest-bar ' + (q.done ? 'good' : 'gold')}><motion.span initial={{ width: 0 }} whileInView={{ width: Math.min(1, q.pct) * 100 + '%' }} viewport={{ once: true }} transition={{ duration: 0.8 }} /></span></span>
                  <Icon name="arrow" size={18} />
                </>
              );
              return q.href === '/#timer'
                ? <button key={q.label} type="button" className={'quest' + (q.done ? ' done' : '')} style={{ width: '100%', textAlign: 'left', font: 'inherit' }} onClick={() => document.getElementById('timer')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>{inner}</button>
                : <Link key={q.label} href={q.href} className={'quest' + (q.done ? ' done' : '')}>{inner}</Link>;
            })}
            <div className="chest-row">
              <motion.div animate={questsDone === 3 ? { rotate: [0, -6, 6, 0] } : {}} transition={{ duration: 0.6 }}><Chest open={questsDone === 3} size={84} /></motion.div>
              <span><b>{questsDone === 3 ? 'Daily chest unlocked!' : 'Daily chest'}</b><br /><span className="muted" style={{ fontSize: '.88rem' }}>{questsDone === 3 ? 'All three quests done today. See you tomorrow for a new set.' : 'Finish all three quests to open it · ' + questsDone + ' of 3 done'}</span></span>
            </div>
          </motion.section>

          <motion.section className="card" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.5, delay: 0.24, ease: [0.2, 0.8, 0.2, 1] }} style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: 12, alignItems: 'center' }}>
              <div style={{ display: 'grid', gap: 10 }}>
                <p className="eyebrow"><Icon name="zap" size={16} />Next on your skill path · {courseTitle}</p>
                <h2 style={{ fontSize: '1.5rem' }}>{lesson?.title}</h2>
                <p className="muted">{lesson?.rule}</p>
                <div><Link className="btn primary" href={'/skills?lesson=' + encodeURIComponent(next.id)}>Start lesson · 8 questions<Icon name="arrow" size={18} /></Link></div>
              </div>
              <span className="hide-phone"><CourseArt course={next.course} size={150} /></span>
            </div>
          </motion.section>

          <motion.section className="card" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.5, delay: 0.28, ease: [0.2, 0.8, 0.2, 1] }} style={{ display: 'grid', gap: 12 }}>
            <div className="row"><h2 style={{ fontSize: '1.2rem' }}>This week</h2><Link href="/plan" className="muted">Full plan →</Link></div>
            <div className="week">
              {week.map((w) => {
                const dt = new Date(w.date + 'T12:00:00Z');
                const cls = 'day' + (state.completed[w.date] ? ' done' : '') + (w.i === i ? ' today' : '') + (w.mode === 'rest' ? ' rest' : '');
                return <div key={w.date} className={cls} aria-label={dateLabel(w.date) + (state.completed[w.date] ? ', done' : w.mode === 'rest' ? ', rest day' : '')}>{dt.toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' })}<b>{state.completed[w.date] ? <Icon name="check" size={14} strokeWidth={3} /> : dt.getUTCDate()}</b></div>;
              })}
            </div>
            <p className="muted" style={{ fontSize: '.82rem' }}>{plan.filter((x) => x.mode !== 'rest' && state.completed[x.date]).length} of {totalStudy} study days finished.</p>
          </motion.section>
        </div>
        <div className="stack" id="timer">
          <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.5, delay: 0.2, ease: [0.2, 0.8, 0.2, 1] }}><Timer /></motion.div>
          <motion.section className="card" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.5, delay: 0.24, ease: [0.2, 0.8, 0.2, 1] }} style={{ display: 'grid', gap: 10 }}>
            <div className="row"><h2 style={{ fontSize: '1.2rem' }}>Flashcards</h2><span className="pill accent">{cardsToday} today</span></div>
            <div style={{ display: 'grid', placeItems: 'center' }}><Scene name="cards" size={190} /></div>
            <p className="muted">Recall, flip and swipe. Missed cards come back tomorrow.</p>
            <div><Link className="btn primary" href="/cards"><Icon name="layers" size={18} />Open today’s deck</Link></div>
          </motion.section>
          <section className="card" style={{ display: 'grid', gap: 12 }}>
            <div className="row"><h2 style={{ fontSize: '1.2rem' }}>Streak</h2><span className="gem-chip"><Flame lit={streak > 0} size={16} />{streak} days</span></div>
            <div className="week-flames">
              {week.map((w) => {
                const dt = new Date(w.date + 'T12:00:00Z');
                const lit = Boolean(state.completed[w.date]);
                return <div key={w.date} aria-label={dateLabel(w.date) + (lit ? ', session done' : '')}><Flame lit={lit} size={22} /><span style={w.i === i ? { color: 'var(--accent)' } : {}}>{dt.toLocaleDateString('en-IN', { weekday: 'narrow', timeZone: 'UTC' })}</span></div>;
              })}
            </div>
            <p className="muted" style={{ fontSize: '.85rem' }}>A flame lights when you finish that day’s session. Rest days don’t break the streak.</p>
          </section>
          <section className="card" style={{ display: 'grid', gap: 10 }}>
            <div className="row"><h2 style={{ fontSize: '1.2rem' }}>Learn anything</h2><Link href="/learn" className="muted">All subjects →</Link></div>
            <div className="list">
              {[['/learn/quant', 'Quant methods & formulas', 'percent'], ['/learn/CN', 'Core CS: CN, OS, DBMS…', 'book'], ['/learn/ml', 'AI & ML with Python', 'brain'], ['/roadmap/python', 'Python → GenAI roadmap', 'mountain']].map(([h, t, ic]) => (
                <Link key={h} href={h} className="quest"><span className="stat-tile tone-blue" style={{ width: 36, height: 36 }}><Icon name={ic} size={18} /></span><span className="qtext"><b>{t}</b></span><Icon name="arrow" size={16} /></Link>
              ))}
            </div>
          </section>
        </div>
      </div>

      <Reveal><News limit={3} /></Reveal>
    </div>
  );
}

// Today's study minutes as a flat meter: one segment per 5 minutes (per 10 when the goal is over an hour).
function GoalMeter({ goal }) {
  const step = goal.goal > 60 ? 10 : 5;
  const n = Math.max(1, Math.ceil(goal.goal / step));
  const left = Math.max(0, goal.goal - goal.minutes);
  return (
    <div className={'goal-meter' + (goal.met ? ' met' : '')} role="img" aria-label={'Daily goal: ' + goal.minutes + ' of ' + goal.goal + ' minutes'}>
      <div className="goal-meter-head"><small>Today’s focus</small><b>{goal.minutes}<span> / {goal.goal} min</span></b></div>
      <div className="goal-segs" aria-hidden="true">
        {Array.from({ length: n }, (_, i) => {
          const fill = Math.max(0, Math.min(1, (goal.minutes - i * step) / step));
          return <span key={i}><motion.i initial={{ width: 0 }} animate={{ width: fill * 100 + '%' }} transition={{ duration: 0.6, delay: 0.1 + i * 0.05 }} /></span>;
        })}
      </div>
      <small className="goal-meter-note">{goal.met ? 'Goal reached today' : left + ' min to go'}</small>
    </div>
  );
}
