'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import Icon from '@/components/Icon';
import { Item, Reveal, Stagger } from '@/components/Motion';
import { useProgress, rankStats, studyStreak } from '@/lib/store';
import { actDays, actIndia, actLevel, actStreaks, actDateLabel, plan, skillLessons, skillMaxLevel } from '@/lib/shared';
import { goalProgress } from '@/lib/coach';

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
  const medals = [
    { name: 'First step', need: 'Finish one lesson', won: lessonsDone >= 1, icon: 'star' },
    { name: 'Week warrior', need: '7-day activity streak', won: streaks.longest >= 7, icon: 'flame' },
    { name: 'Gold standard', need: 'Raise 5 lessons to gold', won: gold >= 5, icon: 'trophy' },
    { name: 'Halfway', need: 'Finish 45 study sessions', won: finished >= 45, icon: 'mountain' },
    { name: 'Card shark', need: 'Review 100 flashcards', won: Object.values(state.activity || {}).filter((v) => v?.k === 'card').length >= 100, icon: 'layers' },
    { name: 'Builder', need: 'Pass 5 code labs', won: labsDone >= 5, icon: 'code' },
  ];

  return (
    <div className="page">
      <header className="page-head"><p className="eyebrow"><Icon name="bars" size={16} />Progress</p><h1>Your expedition so far</h1><p>Every square is a day. Darker means more study recorded on any of your devices.</p></header>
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
        <h2 style={{ fontSize: '1.2rem' }}>Milestones</h2>
        <Stagger className="medals">
          {medals.map((m, k) => (
            <Item key={m.name} className={'medal' + (m.won ? ' won' : '')} whileHover={{ y: -4, rotate: m.won ? -2 : 0 }}>
              <span className="seal"><Icon name={m.won ? m.icon : 'lock'} size={24} /></span><b>{m.name}</b><small>{m.won ? 'Earned' : m.need}</small>
            </Item>
          ))}
        </Stagger>
      </Reveal>
      {tip && <div className="tip" style={{ left: Math.min(tip.x + 12, innerWidth - 270), top: tip.y + 14 }}>{tip.text}</div>}
    </div>
  );
}
