import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Icon from '@/components/Icon';
import { PageHero, Scene } from '@/components/Illustrations';
import { Item, Stagger } from '@/components/Motion';
import { useProgress } from '@/lib/store';
import { plan, phases, strands } from '@/lib/shared';
import { todayIndex, dateLabel } from '@/lib/dates';

export default function Plan() {
  const { state, ready, update } = useProgress();
  const [week, setWeek] = useState(0);
  useEffect(() => setWeek(Math.floor(todayIndex() / 7)), []);
  if (!ready) return <div className="page" aria-busy="true" />;
  const t = todayIndex();
  const weeks = Math.ceil(plan.length / 7);
  const days = plan.slice(week * 7, week * 7 + 7);
  const study = plan.filter((d) => d.mode !== 'rest');
  const done = study.filter((d) => state.completed[d.date]).length;
  return (
    <div className="page">
      <PageHero eyebrow={<><Icon name="map" size={16} />Study plan</>} title="The 90-day route" art={<Scene name="plan" size={210} />} tone="gold"><p>{done} of {study.length} study sessions finished. Tick a day once its session is done; it syncs to your other devices.</p></PageHero>
      <div className="bar good" aria-hidden="true"><motion.span initial={{ width: 0 }} animate={{ width: (done / study.length) * 100 + '%' }} /></div>
      <div className="filters" role="group" aria-label="Weeks" style={{ overflowX: 'auto', flexWrap: 'nowrap', paddingBottom: 4 }}>
        {Array.from({ length: weeks }, (_, w) => {
          const list = plan.slice(w * 7, w * 7 + 7).filter((d) => d.mode !== 'rest');
          const full = list.length && list.every((d) => state.completed[d.date]);
          return <button key={w} type="button" className="filter" aria-pressed={w === week} onClick={() => setWeek(w)} style={{ flex: 'none' }}>{full ? '✓ ' : ''}Week {w + 1}</button>;
        })}
      </div>
      <Stagger className="list" key={week}>
        {days.map((d, k) => {
          const rest = d.mode === 'rest';
          const isDone = !!state.completed[d.date];
          return (
            <Item key={d.date} className={'item' + (isDone ? ' done' : '')} style={d.i === t ? { borderColor: 'var(--accent)', borderWidth: 2 } : {}}>
              <span className="stat-tile tone-accent" style={{ width: 44, height: 44, flexDirection: 'column', fontSize: '.7rem', fontWeight: 800 }}>DAY<b style={{ fontSize: '1rem', lineHeight: 1 }}>{d.i + 1}</b></span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <b>{rest ? 'Rest day' : d.mode === 'light' ? 'Light review' : strands.technical.items[d.tech].title}</b>{d.i === t && <span className="pill accent" style={{ marginLeft: 8 }}>Today</span>}
                <br /><span className="muted" style={{ fontSize: '.85rem' }}>{dateLabel(d.date)}{rest ? '' : ' · ' + d.minutes + ' min · ' + strands.quant.items[d.q].title + ', ' + strands.logic.items[d.l].title + ', ' + strands.english.items[d.e].title}{phases[d.phase] ? ' · ' + phases[d.phase][1] : ''}</span>
              </span>
              {!rest && <button type="button" className={'btn small' + (isDone ? '' : ' primary')} aria-pressed={isDone} disabled={d.i > t} title={d.i > t ? 'Opens on ' + dateLabel(d.date) : ''} onClick={() => update((s) => { s.completed[d.date] = !s.completed[d.date]; })}>{isDone ? <><Icon name="check" size={16} />Done</> : d.i > t ? 'Upcoming' : 'Mark done'}</button>}
            </Item>
          );
        })}
      </Stagger>
    </div>
  );
}
