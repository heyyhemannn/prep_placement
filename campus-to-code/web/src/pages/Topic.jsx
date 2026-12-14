import { useParams } from 'react-router-dom';
import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { CourseArt, PageHero } from '@/components/Illustrations';
import { Block, StudyButton } from '@/components/Study';
import { quickMap, quickRules, resources, strands, plan } from '@/lib/shared';
import { dateLabel } from '@/lib/dates';

const field = { quant: 'q', logic: 'l', english: 'e', technical: 'tech' };

export default function Topic() {
  const { track, i: raw } = useParams();
  const i = Number(raw);
  const g = strands[track];
  const it = g?.items[i];
  const [flip, setFlip] = useState(false);
  if (!it) return <div className="page"><p className="card">Topic not found. <Link href="/learn">Back to Learn</Link></p></div>;
  const rule = quickMap[track]?.[i] != null ? quickRules[quickMap[track][i]] : null;
  const res = resources(track, i);
  const days = plan.filter((d) => d.mode !== 'rest' && d[field[track]] === i).slice(0, 6);
  return (
    <div className="page">
      <p><Link href={'/learn/' + track} className="muted">← {g.label}</Link></p>
      <PageHero eyebrow={<><Icon name="book" size={16} />{g.label} · topic {i + 1} of {g.items.length}</>} title={it.title} art={<CourseArt course={track} size={190} />}>
        <p>{it.note}</p>
        <div><StudyButton id={track + i} title={it.title} small={false} /></div>
      </PageHero>
      <div className="grid-2">
        <div className="stack">
          <Block kind="concept" title="Explanation" icon="brain"><p>{it.note}</p></Block>
          <Block kind="example" title="Worked example" icon="sparkles"><p>{it.example}</p></Block>
          {rule && <Block kind="formula" title={'Shortcut · ' + rule[0]} icon="percent"><p>{rule[1]}</p><span className="muted" style={{ fontFamily: 'inherit', fontWeight: 500 }}>{rule[2]}</span></Block>}
          <Block kind="task" title="Recall check" icon="layers">
            <div style={{ perspective: 1000 }}>
              <motion.button type="button" onClick={() => setFlip(!flip)} aria-pressed={flip} animate={{ rotateY: flip ? 180 : 0 }} transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                style={{ position: 'relative', width: '100%', minHeight: 130, border: 0, background: 'none', padding: 0, transformStyle: 'preserve-3d', textAlign: 'left' }}>
                <span className="flash-face" style={{ position: 'absolute', inset: 0, boxShadow: 'none' }}><b className="flash-q" style={{ fontSize: '1.1rem' }}>{it.front}</b><span className="muted" style={{ fontSize: '.8rem' }}>Tap to see the answer</span></span>
                <span className="flash-face flash-back" style={{ position: 'absolute', inset: 0, boxShadow: 'none' }}><span>{it.back}</span></span>
              </motion.button>
            </div>
          </Block>
        </div>
        <div className="stack">
          <Block kind="concept" title={'Learn it · ' + res.length + ' resources'} icon="play">
            <div className="list">{res.map(([title, url]) => <a key={url} className="item" href={url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', color: 'var(--ink)' }}><span className="stat-tile tone-accent" style={{ width: 34, height: 34 }}><Icon name={/youtube/.test(url) ? 'play' : 'book'} size={16} /></span><span style={{ flex: 1, fontSize: '.9rem' }}>{title}</span><Icon name="external" size={14} /></a>)}</div>
          </Block>
          {days.length > 0 && <Block kind="example" title="In your plan" icon="map"><div className="list">{days.map((d) => <div key={d.date} className="item"><b>Day {d.i + 1}</b><span className="muted">{dateLabel(d.date)}</span></div>)}</div></Block>}
          <div className="row">
            {i > 0 ? <Link className="btn" href={'/topic/' + track + '/' + (i - 1)}>← {g.items[i - 1].title}</Link> : <span />}
            {i < g.items.length - 1 && <Link className="btn primary" href={'/topic/' + track + '/' + (i + 1)}>{g.items[i + 1].title} →</Link>}
          </div>
        </div>
      </div>
    </div>
  );
}
