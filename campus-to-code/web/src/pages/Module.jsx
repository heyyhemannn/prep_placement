import { useState } from 'react';
import TierPill, { TIER_NAMES } from '@/components/TierPill';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import Link from '@/components/Link';
import Icon from '@/components/Icon';
import { Badge, Mascot, PageHero } from '@/components/Illustrations';
import { Item, Stagger } from '@/components/Motion';
import { useProgress } from '@/lib/store';
import { loadModule, moduleById, useLoad } from '@/lib/content';
import { moduleMastery, reviewState, topicMastery } from '@/lib/review';

const levelTone = { beginner: 'good', intermediate: 'accent', advanced: 'gold' };
export function StatusPill({ st }) {
  if (st.status === 'mastered') return <span className="pill gold"><Icon name="trophy" size={14} />Mastered</span>;
  if (st.status === 'due') return <span className="pill accent"><Icon name="refresh" size={14} />Review due</span>;
  if (st.status === 'scheduled') return <span className="pill good"><Icon name="check" size={14} />Review in {st.inDays}d</span>;
  return null;
}

export default function Module() {
  const { id } = useParams();
  const meta = moduleById[id];
  const { state, ready } = useProgress();
  const [tier, setTier] = useState('all');
  const { data: mod, error } = useLoad(() => loadModule(id), id);
  if (!meta) return <div className="page"><p className="card">That module does not exist. <Link href="/learn">Back to Learn</Link></p></div>;
  if (!ready) return <div className="page" aria-busy="true" />;
  const keys = meta.topics.map((t) => id + ':' + t.id);
  const done = keys.filter((k) => state.topicReviews?.[k]?.stage).length;
  const due = keys.filter((k) => reviewState(state, k).status === 'due').length;
  const mastery = moduleMastery(state, meta);
  const tiers = ['A', 'B', 'C'].filter((x) => meta.topics.some((t) => t.meta?.tier === x));
  const firstOpen = meta.topics.find((t) => !state.topicReviews?.[id + ':' + t.id]?.stage);
  return (
    <div className="page">
      <p><Link href="/learn" className="muted">← All subjects</Link></p>
      <PageHero eyebrow={<><Icon name={meta.icon} size={16} />Syllabus module · {meta.topics.length} topics</>} title={meta.title} art={mastery >= 80 ? <Badge icon={meta.icon} tier="gold" size={140} /> : <Mascot mood="wave" size={160} />}>
        <p>{meta.summary}</p>
        <div className="row" style={{ maxWidth: 460 }}><div className="bar" style={{ flex: 1 }}><span style={{ width: mastery + '%' }} /></div><span className="count">{mastery}% mastery</span></div>
        <div className="chips" style={{ marginTop: 10 }}>
          <span className="pill"><Icon name="check" size={14} />{done} / {meta.topics.length} complete</span>
          {due > 0 && <Link href="/review" className="pill accent"><Icon name="refresh" size={14} />{due} review{due === 1 ? '' : 's'} due</Link>}
          {firstOpen && <Link href={'/m/' + id + '/' + firstOpen.id} className="btn primary small">Continue · {firstOpen.title}<Icon name="arrow" size={16} /></Link>}
        </div>
      </PageHero>

      {error && <p className="notice">Could not load this module. Check your connection and reload.</p>}

      {mod?.roadmap?.length > 0 && (
        <section style={{ marginTop: 8 }}>
          <h2 className="section-title">Roadmap</h2>
          <div className="timeline">
            {mod.roadmap.map((r, n) => {
              const rk = r.topics.map((t) => id + ':' + t);
              const c = rk.filter((k) => state.topicReviews?.[k]?.stage).length;
              return (
                <motion.section key={r.tier} className="stage card" initial={{ opacity: 0, x: -14 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                  <span className={'stage-dot' + (c === rk.length ? ' done' : '')}>{c === rk.length ? <Icon name="check" size={16} /> : n + 1}</span>
                  <div className="row"><b style={{ fontSize: '1.05rem' }}>{r.tier}</b><span className="count">{c}/{rk.length}</span></div>
                  {r.goal && <p className="muted">{r.goal}</p>}
                  <div className="chips" style={{ marginTop: 8 }}>{r.topics.map((t) => <Link key={t} href={'/m/' + id + '/' + t} className={'pill' + (state.topicReviews?.[id + ':' + t]?.stage ? ' good' : '')}>{meta.topics.find((x) => x.id === t)?.title || t}</Link>)}</div>
                </motion.section>
              );
            })}
          </div>
        </section>
      )}

      {tiers.length > 1 && (
        <div className="filters" role="group" aria-label="Filter by depth tier" style={{ marginTop: 18 }}>
          <button type="button" className="filter" aria-pressed={tier === 'all'} onClick={() => setTier('all')}>All topics</button>
          {tiers.map((x) => <button key={x} type="button" className="filter" aria-pressed={tier === x} onClick={() => setTier(x)}>Tier {x} · {TIER_NAMES[x]}</button>)}
        </div>
      )}
      {meta.sections.map((sec) => {
        const list = meta.topics.filter((t) => t.section === sec && (tier === 'all' || t.meta?.tier === tier));
        if (!list.length) return null;
        return (
          <section key={sec}>
            <h2 className="section-title">{sec}</h2>
            <Stagger className="dir-grid">
              {list.map((t) => {
                const k = id + ':' + t.id, st = reviewState(state, k), m = topicMastery(state, k);
                return (
                  <Item key={t.id} as={Link} href={'/m/' + id + '/' + t.id} className={'card dir-card lab-tile' + (st.status === 'mastered' ? ' done' : '')}>
                    <div className="row"><span className="chips"><span className={'pill ' + levelTone[t.level]}>{t.level}</span><TierPill meta={t.meta} /></span><span style={{ display: 'flex', gap: 6 }}>{state.bookmarks?.[k] && <Icon name="star" size={16} />}<StatusPill st={st} /></span></div>
                    <h3>{t.title}</h3>
                    <div className="row"><div className="bar" style={{ flex: 1 }}><span style={{ width: m + '%' }} /></div><span className="count">{m}%</span></div>
                    <span className="count">{t.questions} practice questions{t.drills ? ' · ' + t.drills + ' timed drills' : ''}{t.meta ? ' · ~' + t.meta.hours + ' h' : ''}</span>
                  </Item>
                );
              })}
            </Stagger>
          </section>
        );
      })}

      {mod?.tables?.map((tb) => (
        <section key={tb.title}>
          <h2 className="section-title">{tb.title}</h2>
          <div className="card table-wrap"><table className="cmp-table"><thead><tr>{tb.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
            <tbody>{tb.rows.map((r, i) => <tr key={i}>{r.map((c, j) => (j ? <td key={j}>{c}</td> : <th key={j} scope="row">{c}</th>))}</tr>)}</tbody></table></div>
        </section>
      ))}

      {mod?.furtherPractice?.length > 0 && (
        <section className="card" style={{ marginTop: 24, display: 'grid', gap: 10 }}>
          <h2 style={{ fontSize: '1.1rem' }}><Icon name="external" size={18} /> Further practice</h2>
          <div className="chips">{mod.furtherPractice.map((l) => <a key={l.url} className="btn small" href={l.url} target="_blank" rel="noopener noreferrer">{l.label}<Icon name="external" size={14} /></a>)}</div>
        </section>
      )}
    </div>
  );
}
