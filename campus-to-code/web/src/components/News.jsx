import Link from '@/components/Link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import Icon from './Icon';
import { fetchNews, readCache, requestRefresh, watchNews } from '@/lib/news';

export const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };

export function useNews() {
  const [feed, setFeed] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [waiting, setWaiting] = useState(false); // a server fetch was requested and has not landed yet
  const since = useRef(0);
  const [, tick] = useState(0);
  const load = useCallback(async (force = false) => {
    setBusy(true);
    try {
      const f = await fetchNews(force === true);
      setFeed(f); setError('');
      if (f.checked > since.current) setWaiting(false);
    } catch (e) { setError(navigator.onLine ? 'Could not reach the news service.' : 'You are offline. Showing the last saved stories.'); }
    finally { setBusy(false); }
  }, []);
  // Refresh: show new DEV articles at once and ask the server to fetch every source now.
  const refresh = useCallback(async () => {
    since.current = feed?.checked || 0;
    setWaiting(true);
    try { await requestRefresh(); } catch { /* the regular 10-minute job still runs */ }
    await load(true);
    setTimeout(() => { setWaiting(false); load(); }, 45000);
  }, [feed, load]);
  useEffect(() => {
    setFeed(readCache());
    load();
    const stop = watchNews(load);
    const wake = () => { if (!document.hidden) load(); };
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('online', load);
    // Keep "n min ago" labels current.
    const t = setInterval(() => tick((n) => n + 1), 60000);
    return () => { stop(); clearInterval(t); document.removeEventListener('visibilitychange', wake); window.removeEventListener('online', load); };
  }, [load]);
  return { feed, error, busy, waiting, load, refresh };
}

// Sources whose feeds carry no pictures get a designed cover in their own colour instead of a grey box.
const tones = { 'TechCrunch': ['#0F766E', '#134E4A'], 'OpenAI': ['#1F2937', '#0B1220'], 'Microsoft': ['#1D4ED8', '#0F2A6B'], 'AWS ML': ['#B45309', '#3B2405'], 'NVIDIA': ['#4D7C0F', '#1A2E05'] };
const catIcon = { 'Reliability': 'shield', 'AI infrastructure': 'layers', 'Business strategy': 'briefcase', 'AI agents': 'sparkles', 'AI & ML': 'brain', 'Enterprise tech': 'grid' };
function Cover({ s }) {
  const [a, b] = tones[s.source] || ['#115E59', '#0B1F2A'];
  return (
    <div className="cover" style={{ background: 'radial-gradient(120% 90% at 85% 10%, ' + a + ' 0%, ' + b + ' 70%)' }} aria-hidden="true">
      <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="rgba(255,255,255,.10)">{[18, 34, 50, 66].map((r) => <circle key={r} cx="140" cy="12" r={r} />)}</g><path d="M0 70 Q40 52 80 64 T160 56 V90 H0Z" fill="rgba(255,255,255,.06)" /></svg>
      <span className="cover-icon"><Icon name={catIcon[s.category] || 'news'} size={26} /></span>
      <b>{s.source}</b>
    </div>
  );
}
const lessonHref = (l) => (l ? '/roadmap/' + l.split('/')[0] : null);

export function Story({ s, i, big }) {
  const [broken, setBroken] = useState(false);
  const study = lessonHref(s.lesson);
  return (
    <motion.article className="card story" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-30px' }} transition={{ delay: 0.05 * (i % 6), duration: 0.45 }} whileHover={{ y: -5 }}>
      <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ display: 'grid', gap: 10 }}>
        <div className="photo">{s.image && !broken ? <img src={s.image} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} /> : <Cover s={s} />}</div>
        <div className="body">
          <span className="row" style={{ fontSize: '.78rem', fontWeight: 700 }}><span className="pill accent">{s.category || 'Tech'}</span><span className="muted">{s.source} · {ago(s.timestamp)}</span></span>
          <h3>{s.title}</h3>
          {big && s.summary && <p className="muted" style={{ fontSize: '.88rem' }}>{s.summary.slice(0, 180)}{s.summary.length > 180 ? '…' : ''}</p>}
          {big && s.question && <p style={{ fontSize: '.85rem' }}><b>Interview angle:</b> {s.question}</p>}
        </div>
      </a>
      {big && (
        <div className="story-foot">
          <a href={s.url} target="_blank" rel="noopener noreferrer"><Icon name="external" size={14} />Read on {s.source}</a>
          {study && <Link href={study}><Icon name="book" size={14} />Study the skill</Link>}
        </div>
      )}
    </motion.article>
  );
}

// Compact block for Today: the newest stories.
export default function News({ limit = 3 }) {
  const { feed, error } = useNews();
  const stories = feed ? feed.items.filter((x) => x.image).slice(0, limit) : [];
  const fresh = feed && Date.now() - feed.checked < 30 * 60000;
  return (
    <section className="card" style={{ display: 'grid', gap: 14 }} aria-labelledby="news-title">
      <div className="row">
        <div><p className="eyebrow"><Icon name="news" size={16} />Latest{feed?.checked ? ' · updated ' + ago(feed.checked) : ''}</p><h2 id="news-title" style={{ fontSize: '1.3rem' }}>Tech news for interviews</h2></div>
        <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>{fresh && <span className="live">Live</span>}<Link href="/news">All news →</Link></span>
      </div>
      {error && <p className="notice" role="status">{error}</p>}
      {stories.length ? <div className="news-grid">{stories.map((s, i) => <Story key={s.url} s={s} i={i} />)}</div> : !error && <p className="muted">Loading the latest stories…</p>}
    </section>
  );
}
