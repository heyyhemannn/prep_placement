import { useState } from 'react';
import { motion } from 'framer-motion';
import Icon from '@/components/Icon';
import { Badge, PageHero, Scene } from '@/components/Illustrations';
import { Item, Reveal, Stagger } from '@/components/Motion';
import { useProgress, rankStats, studyStreak } from '@/lib/store';
import { actDays, actIndia, actLevel, actStreaks, actDateLabel, plan, skillLessons, skillMaxLevel } from '@/lib/shared';
import { goalProgress } from '@/lib/coach';
import WeeklyReport from '@/components/WeeklyReport';

const labels = { skill: 'Skill path', card: 'Flashcards', study: 'Studied', lab: 'Code lab', quiz: 'Quiz', focus: 'Focus timer', session: 'Session', daily: 'Daily challenge' };

export default function Progress() {
  const { state, ready } = useProgress();
  const today = ready ? actIndia(Date.now()) : '';
  const [sel, setSel] = useState('');
  const [tip, setTip] = useState(null);
  if (!ready) return <div className="page" aria-busy="true" />;
  const days = actDays(state);
  const streaks = actStreaks(days, today);
  const { points, level, into, finished, labsDone } = rankStats(state);
  const goal = goalProgress(state);
  const planDates = Object.fromEntries(plan.map((d) => [d.date, d.mode]));
  const selected = sel || today;

  // 53 weeks ending this week, Monday first.
  const end = new Date(today + 'T00:00:00Z');
  const start = new Date(end.getTime() - (52 * 7 + ((end.getUTCDay() + 6) % 7)) * 86400000);
  const cells = Array.from({ length: 53 * 7 }, (_, k) => new Date(start.getTime() + k * 86400000).toISOString().slice(0, 10));
  const day = days[selected];

  const lessonsDone = Object.keys(skillLessons).filter((id) => state.skills[id]?.level > 0).length;
  const gold = Object.keys(skillLessons).filter((id) => state.skills[id]?.level >= skillMaxLevel).length;
  const totalStudy = plan.filter((d) => d.mode !== 'rest').length;
  // Milestones are earned from real records only.
  const cards = Object.values(state.activity || {}).filter((v) => v?.k === 'card').length;
  const studiedAll = Object.values(state.studied || {}).filter(Boolean).length;
  const focusMin = Object.values(state.focusSessions || {}).reduce((a, n) => a + (Number(n) || 0), 0);
  const gates = Object.keys(state.studied || {}).filter((k) => k.startsWith('gate-') && state.studied[k]).length;
  const allLessons = Object.keys(skillLessons).length;
  // Each badge is earned from real records only, and shows progress toward it.
  const medals = [
    { name: 'First step', need: 'Finish one skill lesson', have: lessonsDone, goal: 1, icon: 'star', tier: 'bronze' },
    { name: 'Skill climber', need: 'Finish 10 skill lessons', have: lessonsDone, goal: 10, icon: 'zap', tier: 'silver' },
    { name: 'Path master', need: 'Finish every skill lesson', have: lessonsDone, goal: allLessons, icon: 'mountain', tier: 'gold' },
    { name: 'Gold standard', need: 'Raise 5 lessons to gold', have: gold, goal: 5, icon: 'trophy', tier: 'gold' },
    { name: 'Week warrior', need: '7-day activity streak', have: streaks.longest, goal: 7, icon: 'flame', tier: 'silver' },
    { name: 'Unstoppable', need: '30-day activity streak', have: streaks.longest, goal: 30, icon: 'flame', tier: 'gold' },
    { name: 'Card shark', need: 'Review 100 flashcards', have: cards, goal: 100, icon: 'layers', tier: 'silver' },
    { name: 'Bookworm', need: 'Study 10 lessons in Learn', have: studiedAll, goal: 10, icon: 'book', tier: 'bronze' },
    { name: 'Scholar', need: 'Study 100 lessons in Learn', have: studiedAll, goal: 100, icon: 'library', tier: 'gold' },
    { name: 'Deep focus', need: '300 minutes on the focus timer', have: focusMin, goal: 300, icon: 'clock', tier: 'silver' },
    { name: 'Halfway', need: 'Finish 45 study sessions', have: finished, goal: 45, icon: 'map', tier: 'silver' },
    { name: 'Summit', need: 'Finish all ' + totalStudy + ' study sessions', have: finished, goal: totalStudy, icon: 'trophy', tier: 'gold' },
    { name: 'Roadrunner', need: 'Pass a roadmap stage check', have: gates, goal: 1, icon: 'target', tier: 'bronze' },
    { name: 'Builder', need: 'Pass 5 code labs', have: labsDone, goal: 5, icon: 'code', tier: 'silver' },
  ].map((m) => ({ ...m, won: m.have >= m.goal }));

  return (
    <div className="page">
      <PageHero eyebrow={<><Icon name="bars" size={16} />Progress</>} title="Your expedition so far" art={<Scene name="progress" size={210} />} tone="gold"><p>Every square is a day. Darker means more study recorded on any of your devices.</p></PageHero>
      <Stagger as="section" className="stats">
        {[
          ['flame', 'tone-gold', 'Study streak', studyStreak(state) + ' days', 'finished sessions in a row'],
          ['zap', 'tone-accent', 'Active-day streak', streaks.current + ' days', 'longest ' + streaks.longest],
          ['star', 'tone-gold', 'Level ' + level, points + ' XP', 200 - into + ' XP to next level'],
          ['check', 'tone-good', 'Sessions done', finished + ' / ' + totalStudy, 'study days finished'],
          ['target', 'tone-blue', 'Today’s goal', goal.minutes + ' / ' + goal.goal + ' min', goal.met ? 'reached' : 'in progress'],
        ].map(([icon, tone, label, value, note], k) => (
          <Item key={label} className="stat">
            <span className={'stat-tile ' + tone}><Icon name={icon} size={22} /></span><span><small>{label}</small><b>{value}</b><em>{note}</em></span>
          </Item>
        ))}
      </Stagger>
      <WeeklyReport state={state} />

      <Reveal as="section" className="card" style={{ display: 'grid', gap: 14 }}>
        <div className="row"><h2 style={{ fontSize: '1.2rem' }}>Study activity</h2><span className="muted">{streaks.active} active days</span></div>
        <div className="heat-scroll">
          <div className="heat" role="grid" aria-label="Study activity for the last year">
            {cells.map((date) => {
              if (date > today) return <span key={date} className="cell future" />;
              const n = days[date]?.items.length || 0;
              const label = actDateLabel(date) + ': ' + (n ? n + ' activit' + (n === 1 ? 'y' : 'ies') : 'no study recorded') + (planDates[date] === 'rest' ? ', rest day' : '');
              return <button key={date} type="button" className={'cell l' + actLevel(n)} aria-label={label} aria-pressed={date === selected} tabIndex={date === selected ? 0 : -1}
                onClick={() => setSel(date)} onMouseEnter={(e) => setTip({ x: e.clientX, y: e.clientY, text: label })} onMouseLeave={() => setTip(null)}
                onKeyDown={(e) => { const step = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[e.key]; if (step) { e.preventDefault(); const nd = new Date(Date.parse(date) + step * 86400000).toISOString().slice(0, 10); if (nd <= today && nd >= cells[0]) { setSel(nd); setTimeout(() => document.querySelector('.cell[aria-pressed="true"]')?.focus(), 0); } } }} />;
            })}
          </div>
        </div>
        <div className="legend" aria-hidden="true">Less <span className="cell" /><span className="cell l1" /><span className="cell l2" /><span className="cell l3" /><span className="cell l4" /> More</div>
        <div style={{ display: 'grid', gap: 8 }}>
          <h3 style={{ fontSize: '1rem' }}>{actDateLabel(selected)}{day?.minutes ? ' · ' + day.minutes + ' focus min' : ''}</h3>
          {day?.items.length ? <div className="list">{day.items.slice(0, 12).map((it, k) => <div key={k} className="item"><span className="pill accent">{labels[it.k] || 'Study'}</span><span>{it.t}</span></div>)}</div> : <p className="muted">{planDates[selected] === 'rest' ? 'Rest day.' : 'No study recorded.'}</p>}
        </div>
      </Reveal>

      <Reveal as="section" className="card" style={{ display: 'grid', gap: 14 }}>
        <div className="row"><h2 style={{ fontSize: '1.2rem' }}>Badges</h2><span className="pill gold">{medals.filter((m) => m.won).length} / {medals.length} earned</span></div>
        <Stagger className="medals">
          {medals.map((m, k) => (
            <Item key={m.name} className={'medal' + (m.won ? ' won' : '')} whileHover={{ y: -4, rotate: m.won ? -2 : 0 }}>
              <Badge icon={m.icon} tier={m.tier} won={m.won} size={72} /><b>{m.name}</b><small>{m.won ? 'Earned · ' + m.tier : m.need}</small>
              {!m.won && <span className="bar" style={{ width: '80%', height: 6 }}><span style={{ width: Math.min(100, (m.have / m.goal) * 100) + '%' }} /></span>}
              {!m.won && <small>{Math.min(m.have, m.goal)} / {m.goal}</small>}
            </Item>
          ))}
        </Stagger>
      </Reveal>
      {tip && <div className="tip" style={{ left: Math.min(tip.x + 12, innerWidth - 270), top: tip.y + 14 }}>{tip.text}</div>}
    </div>
  );
}
