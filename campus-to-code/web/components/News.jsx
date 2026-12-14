'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Icon from './Icon';
import { editionsAt, editionStories, fetchNews, readCache, watchNews } from '@/lib/news';

const clock = (t) => new Date(t).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' });
const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };

export function useNews() {
  const [feed, setFeed] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [, tick] = useState(0);
  const load = useCallback(async () => {
    setBusy(true);
    try { setFeed(await fetchNews()); setError(''); } catch (e) { setError(navigator.onLine ? 'Could not reach the news service.' : 'You are offline. Showing the last saved edition.'); }
    finally { setBusy(false); }
  }, []);
  useEffect(() => {
    setFeed(readCache());
    load();
    const stop = watchNews(load);
    const wake = () => { if (!document.hidden) load(); };
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('online', load);
    // Re-check each minute so the 9 AM and 4 PM editions switch over on time.
    const t = setInterval(() => tick((n) => n + 1), 60000);
    return () => { stop(); clearInterval(t); document.removeEventListener('visibilitychange', wake); window.removeEventListener('online', load); };
  }, [load]);
  return { feed, error, busy, load };
}

export function Story({ s, i, big }) {
  return (
    <motion.article className="card story" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-30px' }} transition={{ delay: 0.05 * (i % 6), duration: 0.45 }} whileHover={{ y: -5 }} whileTap={{ scale: 0.985 }}>
      <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ display: 'grid', gap: 10 }}>
        <div className="photo">{s.image ? <img src={s.image} alt="" loading="lazy" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.remove(); }} /> : s.source}</div>
        <div className="body">
          <span className="row" style={{ fontSize: '.78rem', fontWeight: 700 }}><span className="pill accent">{s.category || 'Tech'}</span><span className="muted">{s.source} · {ago(s.timestamp)}{s.earlier ? ' · earlier' : ''}</span></span>
          <h3>{s.title}</h3>
          {big && s.summary && <p className="muted" style={{ fontSize: '.88rem' }}>{s.summary.slice(0, 180)}{s.summary.length > 180 ? '…' : ''}</p>}
          {big && s.question && <p style={{ fontSize: '.85rem' }}><b>Interview angle:</b> {s.question}</p>}
        </div>
      </a>
    </motion.article>
  );
}

// Compact block for Today: the current 9 AM / 4 PM edition.
export default function News({ limit = 3 }) {
  const { feed, error } = useNews();
  const ed = editionsAt();
  const stories = feed ? editionStories(feed.items, ed.current, limit) : [];
  const fresh = feed && Date.now() - feed.checked < 45 * 60000;
  return (
    <section className="card" style={{ display: 'grid', gap: 14 }} aria-labelledby="news-title">
      <div className="row">
        <div><p className="eyebrow"><Icon name="news" size={16} />{ed.current.title} · {clock(ed.current.at)} IST</p><h2 id="news-title" style={{ fontSize: '1.3rem' }}>Tech news for interviews</h2></div>
        <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>{fresh && <span className="live">Live</span>}<Link href="/news/">All news →</Link></span>
      </div>
      {error && <p className="notice" role="status">{error}</p>}
      {stories.length ? <div className="news-grid">{stories.map((s, i) => <Story key={s.url} s={s} i={i} />)}</div> : !error && <p className="muted">Loading the latest edition…</p>}
      <p className="muted" style={{ fontSize: '.8rem' }}>New editions at 9:00 AM and 4:00 PM IST; stories update live in between. Next: {ed.next.title} at {clock(ed.next.at)}.</p>
    </section>
  );
}
