import { useState } from 'react';
import Icon from '@/components/Icon';
import { PageHero, Scene } from '@/components/Illustrations';
import { Story, useNews } from '@/components/News';
import { editionsAt, editionStories, newsSources } from '@/lib/news';

const clock = (t) => new Date(t).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', day: 'numeric', month: 'short' });

export default function NewsPage() {
  const { feed, error, busy, load } = useNews();
  const [tab, setTab] = useState('current');
  const [cat, setCat] = useState('All');
  const ed = editionsAt();
  const items = feed?.items || [];
  const latest = items.filter((x) => x.timestamp >= ed.current.at).slice(0, 12);
  const lists = { current: editionStories(items, ed.current, 9), latest, previous: editionStories(items, ed.previous, 9), all: items.slice(0, 40) };
  const cats = ['All', ...new Set(items.map((x) => x.category).filter(Boolean))];
  const shown = lists[tab].filter((x) => cat === 'All' || x.category === cat);
  return (
    <div className="page">
      <PageHero eyebrow={<><Icon name="news" size={16} />Tech news{feed && Date.now() - feed.checked < 45 * 60000 && <span className="live" style={{ marginLeft: 8 }}>Live</span>}</>} title="Two editions a day" art={<Scene name="news" size={210} />} tone="blue"><p>The Morning edition lands at 9:00 AM and the Evening edition at 4:00 PM IST. Between them, new stories stream in live. Each story has an interview angle to practise.</p></PageHero>
      <div className="row">
        <div className="filters" role="group" aria-label="Edition">
          {[['current', ed.current.title], ['latest', 'Since ' + clock(ed.current.at).split(', ').pop() + ' · ' + latest.length], ['previous', ed.previous.title === ed.current.title ? 'Yesterday’s ' + ed.previous.title.toLowerCase() : ed.previous.title], ['all', 'This week']].map(([k, label]) => (
            <button key={k} type="button" className="filter" aria-pressed={tab === k} onClick={() => setTab(k)}>{label}</button>
          ))}
        </div>
        <button type="button" className="btn small" onClick={load} disabled={busy}><Icon name="refresh" size={16} />{busy ? 'Refreshing…' : 'Refresh'}</button>
      </div>
      <div className="filters" role="group" aria-label="Topic">{cats.map((c) => <button key={c} type="button" className="filter" aria-pressed={c === cat} onClick={() => setCat(c)} style={{ minHeight: 34, fontSize: '.85rem' }}>{c}</button>)}</div>
      {error && <p className="notice" role="status">{error}</p>}
      <p className="muted" style={{ fontSize: '.85rem' }}>{feed ? 'Sources checked ' + clock(feed.checked) + ' IST · next edition ' + ed.next.title.toLowerCase() + ' at ' + clock(ed.next.at) : 'Loading…'}</p>
      {shown.length ? <div className="news-grid">{shown.map((s, i) => <Story key={s.url} s={s} i={i} big />)}</div> : feed && <p className="card muted">{tab === 'latest' ? 'No new stories since this edition yet. They appear here automatically.' : 'No stories in this view.'}</p>}
      {!feed && !error && <div className="news-grid" aria-busy="true">{[0, 1, 2, 3, 4, 5].map((k) => <div key={k} className="card story skeleton"><div className="photo" /><div className="body"><span /><span /><span /></div></div>)}</div>}
      <section className="card" style={{ display: 'grid', gap: 10, marginTop: 24 }}>
        <h2 style={{ fontSize: '1.15rem' }}><Icon name="library" size={18} /> Sources</h2>
        <p className="muted" style={{ fontSize: '.88rem' }}>The server reads these feeds every 15 minutes and keeps stories about AI, infrastructure, reliability and the tech business. Each story links to the original article.</p>
        <div className="chips">{newsSources.map(([name, url]) => <a key={name} className="btn small" href={url} target="_blank" rel="noopener noreferrer">{name}<Icon name="external" size={14} /></a>)}</div>
      </section>
    </div>
  );
}
