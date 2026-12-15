import { useState } from 'react';
import Icon from '@/components/Icon';
import { PageHero, Scene } from '@/components/Illustrations';
import { Story, ago, useNews } from '@/components/News';
import { newsSources } from '@/lib/news';

const IST = 5.5 * 3600000;
const istMidnight = () => Math.floor((Date.now() + IST) / 86400000) * 86400000 - IST;

// Live tech news: stories stream in as the server reads its sources; Refresh asks it to read them now.
export default function NewsPage() {
  const { feed, error, busy, waiting, refresh } = useNews();
  const [tab, setTab] = useState('latest');
  const [cat, setCat] = useState('All');
  const items = feed?.items || [];
  const lists = { latest: items.slice(0, 30), today: items.filter((x) => x.timestamp >= istMidnight()), week: items };
  const cats = ['All', ...new Set(items.map((x) => x.category).filter(Boolean))];
  const shown = lists[tab].filter((x) => cat === 'All' || x.category === cat);
  // The newest story with a photo leads the page.
  const lead = shown.find((x) => x.image);
  const rest = shown.filter((x) => x !== lead);
  const live = feed && Date.now() - feed.checked < 30 * 60000;
  return (
    <div className="page">
      <PageHero eyebrow={<><Icon name="news" size={16} />Tech news{live && <span className="live" style={{ marginLeft: 8 }}>Live</span>}</>} title="What changed in tech today" art={<Scene name="news" size={210} />} tone="blue">
        <p>Fresh stories from {newsSources.length} sources, newest first. Press Refresh and the server reads every source again; new stories appear here by themselves within about half a minute.</p>
      </PageHero>
      <div className="row news-bar">
        <div className="filters" role="group" aria-label="Time range">
          {[['latest', 'Latest'], ['today', 'Today · ' + lists.today.length], ['week', 'This week · ' + items.length]].map(([k, label]) => (
            <button key={k} type="button" className="filter" aria-pressed={tab === k} onClick={() => setTab(k)}>{label}</button>
          ))}
        </div>
        <button type="button" className="btn small primary" onClick={refresh} disabled={busy || waiting}>
          <span className={waiting || busy ? 'spin' : ''} style={{ display: 'inline-grid' }}><Icon name="refresh" size={16} /></span>{waiting ? 'Fetching sources…' : busy ? 'Loading…' : 'Refresh'}
        </button>
      </div>
      <div className="filters" role="group" aria-label="Topic">{cats.map((c) => <button key={c} type="button" className="filter" aria-pressed={c === cat} onClick={() => setCat(c)} style={{ minHeight: 34, fontSize: '.85rem' }}>{c}</button>)}</div>
      {error && <p className="notice" role="status">{error}</p>}
      <p className="muted" style={{ fontSize: '.85rem' }} role="status">
        {feed ? 'Sources read ' + ago(feed.checked) + ' · ' + items.length + ' stories this week' + (waiting ? ' · reading every source now, new stories will slide in' : '') : 'Loading…'}
      </p>
      {lead && <div className="news-lead"><Story s={lead} i={0} big /></div>}
      {rest.length ? <div className="news-grid">{rest.map((s, i) => <Story key={s.url} s={s} i={i} big />)}</div> : feed && !lead && <p className="card muted">{tab === 'today' ? 'No stories yet today. Press Refresh to read the sources now.' : 'No stories in this view.'}</p>}
      {!feed && !error && <div className="news-grid" aria-busy="true">{[0, 1, 2, 3, 4, 5].map((k) => <div key={k} className="card story skeleton"><div className="photo" /><div className="body"><span /><span /><span /></div></div>)}</div>}
      <section className="card" style={{ display: 'grid', gap: 10, marginTop: 24 }}>
        <h2 style={{ fontSize: '1.15rem' }}><Icon name="library" size={18} /> Sources</h2>
        <p className="muted" style={{ fontSize: '.88rem' }}>The server reads these feeds every 10 minutes and whenever someone presses Refresh (at most once a minute). DEV articles load straight from DEV each time. Every story links to the original article.</p>
        <div className="chips">{newsSources.map(([name, url]) => <a key={name} className="btn small" href={url} target="_blank" rel="noopener noreferrer">{name}<Icon name="external" size={14} /></a>)}</div>
      </section>
    </div>
  );
}
