import { useState } from 'react';
import { motion } from 'framer-motion';
import Icon from '@/components/Icon';
import { PageHero, Scene } from '@/components/Illustrations';
import { Item, Stagger } from '@/components/Motion';
import { useProgress } from '@/lib/store';
import { strands, resources, actAdd, actRemove } from '@/lib/shared';

export default function Library() {
  const { state, ready, update } = useProgress();
  const [track, setTrack] = useState('quant');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState('');
  if (!ready) return <div className="page" aria-busy="true" />;
  const g = strands[track];
  const needle = q.trim().toLowerCase();
  const items = g.items.map((it, i) => ({ ...it, i })).filter((it) => !needle || (it.title + ' ' + it.note).toLowerCase().includes(needle));
  const done = g.items.filter((_, i) => state.studied[track + i]).length;
  return (
    <div className="page">
      <PageHero eyebrow={<><Icon name="library" size={16} />Resource library</>} title="Every topic, with the best free resources" art={<Scene name="library" size={210} />}><p>Videos in Telugu, Hindi and English plus reading for each topic. Mark a topic studied once you can explain it.</p></PageHero>
      <div className="filters" role="group" aria-label="Track">
        {Object.entries(strands).map(([k, s]) => <button key={k} type="button" className="filter" aria-pressed={k === track} onClick={() => { setTrack(k); setOpen(''); }}>{s.label} · {s.items.filter((_, i) => state.studied[k + i]).length}/{s.items.length}</button>)}
      </div>
      <label className="search"><Icon name="search" /><span className="sr-only">Search topics</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={'Search ' + g.label.toLowerCase()} type="search" /></label>
      <p className="muted" role="status">{done} of {g.items.length} studied · {items.length} shown</p>
      <Stagger className="topics" key={track + needle}>
        {items.map((it, k) => {
          const id = track + it.i;
          const studied = !!state.studied[id];
          const res = resources(track, it.i);
          return (
            <Item as="section" key={id} className="card topic" style={studied ? { borderColor: 'var(--good)' } : {}}>
              <div className="row" style={{ alignItems: 'flex-start' }}><h2 style={{ fontSize: '1.08rem', flex: 1 }}>{it.title}</h2>{studied && <span className="pill good"><Icon name="check" size={14} />Studied</span>}</div>
              <p className="muted" style={{ fontSize: '.9rem' }}>{it.note}</p>
              {open === id && <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ display: 'grid', gap: 4 }}>
                {it.example && <p style={{ fontSize: '.9rem' }}><b>Example:</b> {it.example}</p>}
                {res.map(([title, url]) => <a key={url} className="res" href={url} target="_blank" rel="noopener noreferrer"><Icon name={/youtube/.test(url) ? 'play' : 'external'} size={16} />{title}</a>)}
              </motion.div>}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="btn small" aria-expanded={open === id} onClick={() => setOpen(open === id ? '' : id)}>{open === id ? 'Hide' : res.length + ' resources'}</button>
                <button type="button" className={'btn small' + (studied ? '' : ' primary')} aria-pressed={studied} onClick={() => update((s) => { if (s.studied[id]) { s.studied[id] = false; actRemove(s, 'study', id); } else { s.studied[id] = true; actAdd(s, 'study', id, it.title); } })}>{studied ? 'Undo' : 'Mark studied'}</button>
              </div>
            </Item>
          );
        })}
      </Stagger>
    </div>
  );
}
