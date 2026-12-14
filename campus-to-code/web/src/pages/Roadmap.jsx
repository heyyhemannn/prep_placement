import { useParams } from 'react-router-dom';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { Badge, PageHero, Scene } from '@/components/Illustrations';
import { Block, Code, LessonCard, Quiz, RevealAnswer } from '@/components/Study';
import { useProgress } from '@/lib/store';
import { roadStages, tracks } from '@/lib/directory';
import { resources } from '@/lib/shared';

export default function Roadmap() {
  const { track } = useParams();
  const { state, ready, update } = useProgress();
  const [open, setOpen] = useState('');
  const t = tracks[track];
  if (!t) return <div className="page"><p className="card">Roadmap not found. <Link href="/learn">Back to Learn</Link></p></div>;
  if (!ready) return <div className="page" aria-busy="true" />;
  const stages = roadStages.filter((s) => s.track === track);
  const count = (s) => s.lessons.filter((_, i) => state.studied['road-' + s.id + '-' + i]).length;
  const complete = (s) => count(s) === s.lessons.length && state.studied['gate-' + s.id];
  const finished = stages.filter(complete).length;
  const current = stages.find((s) => !complete(s))?.id;
  return (
    <div className="page">
      <p><Link href="/learn" className="muted">← All subjects</Link></p>
      <PageHero eyebrow={<><Icon name="map" size={16} />Career roadmap</>} title={t[0]} art={<Scene name="plan" size={210} />} tone="gold">
        <p>{t[1]}</p>
        <p><b>Capstone:</b> {t[2]}</p>
        <div className="row" style={{ maxWidth: 440 }}><div className="bar gold" style={{ flex: 1 }}><span style={{ width: (finished / stages.length) * 100 + '%' }} /></div><span className="count">{finished} / {stages.length} stages</span></div>
      </PageHero>
      <div className="timeline">
        {stages.map((s, n) => {
          const c = count(s), done = complete(s), isOpen = open === s.id || (!open && s.id === current);
          const video = resources('technical', s.video)?.[0];
          return (
            <motion.section key={s.id} className="stage card" initial={{ opacity: 0, x: -14 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.35 }} style={s.id === current ? { borderColor: 'var(--accent)' } : {}}>
              <span className={'stage-dot' + (done ? ' done' : '')}>{done ? <Icon name="check" size={16} /> : n + 1}</span>
              <button type="button" className="unit-toggle" style={{ all: 'unset', cursor: 'pointer', display: 'flex', gap: 12, alignItems: 'center', width: '100%' }} aria-expanded={isOpen} onClick={() => setOpen(isOpen ? '-' : s.id)}>
                <span style={{ flex: 1 }}><b style={{ fontSize: '1.1rem' }}>{s.title}</b><br /><span className="muted" style={{ fontSize: '.9rem' }}>{s.goal}</span></span>
                {done ? <Badge icon="trophy" tier="gold" size={46} /> : <span className="count">{c}/{s.lessons.length}</span>}
                <motion.span animate={{ rotate: isOpen ? 180 : 0 }} style={{ display: 'grid' }}><Icon name="chevron" /></motion.span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div className="detail" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden', paddingTop: 14 }}>
                    {s.lessons.map((l, i) => (
                      <LessonCard key={i} n={i + 1} id={'road-' + s.id + '-' + i} title={l[0]}>
                        <Block kind="concept" title="Explanation" icon="brain"><p>{l[1]}</p></Block>
                        {l[2] && <Block kind="task" title="Code" icon="code"><Code>{l[2]}</Code></Block>}
                        <Block kind="pitfall" title="Watch out" icon="shield"><p>{l[3]}</p></Block>
                        <Block kind="task" title="Exercise" icon="target"><p>{l[4]}</p><RevealAnswer>{l[5]}</RevealAnswer></Block>
                      </LessonCard>
                    ))}
                    <Block kind="formula" title={state.studied['gate-' + s.id] ? 'Stage check passed' : 'Stage check'} icon="trophy">
                      <Quiz id={'gate-' + s.id} question={s.check[0]} answer={s.check[1]} others={s.check.slice(2, -1)} why={s.check.at(-1)} onPass={() => update((st) => { st.studied['gate-' + s.id] = true; })} />
                    </Block>
                    <div className="chips">
                      {s.source && <a className="btn small" href={s.source} target="_blank" rel="noopener noreferrer"><Icon name="book" size={16} />Official guide</a>}
                      {video && <a className="btn small" href={video[1]} target="_blank" rel="noopener noreferrer"><Icon name="play" size={16} />{video[0]}</a>}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.section>
          );
        })}
      </div>
    </div>
  );
}
