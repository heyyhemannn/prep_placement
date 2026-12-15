import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Icon from '@/components/Icon';
import { Mascot, PageHero } from '@/components/Illustrations';
import { useProgress } from '@/lib/store';

// Live data from free public APIs that allow browser requests. Nothing here needs a key.
const sources = {
  hn: { label: 'Hacker News', url: 'https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=20',
    map: (d) => d.hits.map((h) => ({ id: h.objectID, title: h.title, url: h.url || 'https://news.ycombinator.com/item?id=' + h.objectID, meta: h.points + ' points · ' + h.num_comments + ' comments', discuss: 'https://news.ycombinator.com/item?id=' + h.objectID })) },
  devto: { label: 'dev.to · career', url: 'https://dev.to/api/articles?tag=career&top=7&per_page=15',
    map: (d) => d.map((a) => ({ id: a.id, title: a.title, url: a.url, meta: a.user.name + ' · ' + a.reading_time_minutes + ' min read · ' + a.positive_reactions_count + ' reactions' })) },
  devtoDsa: { label: 'dev.to · algorithms', url: 'https://dev.to/api/articles?tag=algorithms&top=30&per_page=15',
    map: (d) => d.map((a) => ({ id: a.id, title: a.title, url: a.url, meta: a.user.name + ' · ' + a.reading_time_minutes + ' min read' })) },
  contests: { label: 'Codeforces contests', url: 'https://codeforces.com/api/contest.list?gym=false',
    map: (d) => d.result.filter((c) => c.phase === 'BEFORE').sort((a, b) => a.startTimeSeconds - b.startTimeSeconds).slice(0, 12).map((c) => ({ id: c.id, title: c.name, url: 'https://codeforces.com/contests/' + c.id, meta: new Date(c.startTimeSeconds * 1000).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) + ' IST · ' + Math.round(c.durationSeconds / 3600 * 10) / 10 + ' h' })) },
};

function useFeed(key) {
  const [s, setS] = useState({ items: null, error: '' });
  useEffect(() => {
    let live = true;
    setS({ items: null, error: '' });
    fetch(sources[key].url, { signal: AbortSignal.timeout(12000) }).then((r) => { if (!r.ok) throw Error(r.status); return r.json(); })
      .then((d) => live && setS({ items: sources[key].map(d), error: '' }))
      .catch(() => live && setS({ items: [], error: navigator.onLine ? 'This source did not respond. Try again in a minute.' : 'You are offline. Live feeds return when you reconnect.' }));
    return () => { live = false; };
  }, [key]);
  return s;
}

export default function Live() {
  const [tab, setTab] = useState('hn');
  const feed = useFeed(tab);
  return (
    <div className="page">
      <PageHero eyebrow={<><Icon name="zap" size={16} />Live</>} title="Live feeds and coding profiles" art={<Mascot mood="happy" size={150} />}>
        <p>Fresh tech news, upcoming Codeforces contests and your practice counts across sites. Feeds come straight from free public APIs.</p>
      </PageHero>
      <Profiles />
      <div className="filters" role="tablist" aria-label="Feeds" style={{ margin: '22px 0 12px' }}>
        {Object.entries(sources).map(([k, v]) => <button key={k} type="button" role="tab" className="filter" aria-selected={tab === k} aria-pressed={tab === k} onClick={() => setTab(k)}>{v.label}</button>)}
      </div>
      {feed.error && <p className="notice" role="status">{feed.error}</p>}
      <div className="list" aria-busy={!feed.items}>
        {!feed.items && Array.from({ length: 6 }, (_, i) => <div key={i} className="item skeleton" style={{ height: 60 }} />)}
        {feed.items?.map((x) => (
          <motion.div key={x.id} className="item" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <a href={x.url} target="_blank" rel="noopener noreferrer"><b>{x.title}</b></a>
              <p className="count">{x.meta}{x.discuss && <> · <a href={x.discuss} target="_blank" rel="noopener noreferrer">discussion</a></>}</p>
            </div>
            <Icon name="external" size={16} />
          </motion.div>
        ))}
        {feed.items?.length === 0 && !feed.error && <p className="muted">Nothing here right now.</p>}
      </div>
    </div>
  );
}

// Codeforces stats are fetched live from the handle; LeetCode and GeeksforGeeks have no open CORS API, so counts are entered by hand.
function Profiles() {
  const { state, ready, update } = useProgress();
  const [handle, setHandle] = useState('');
  const [cf, setCf] = useState(null);
  const [err, setErr] = useState('');
  const saved = state.live?.cfHandle?.value || '';
  useEffect(() => { setHandle(saved); }, [saved]);
  useEffect(() => {
    if (!saved) return;
    setErr('');
    Promise.all([
      fetch('https://codeforces.com/api/user.info?handles=' + encodeURIComponent(saved)).then((r) => r.json()),
      fetch('https://codeforces.com/api/user.status?handle=' + encodeURIComponent(saved) + '&from=1&count=1000').then((r) => r.json()),
    ]).then(([info, st]) => {
      if (info.status !== 'OK') throw Error(info.comment);
      const ok = new Set((st.result || []).filter((s) => s.verdict === 'OK').map((s) => s.problem.contestId + s.problem.index));
      setCf({ ...info.result[0], solved: ok.size });
    }).catch((e) => setErr(/not found/i.test(e.message) ? 'No Codeforces user with that handle.' : 'Codeforces did not respond. Try again later.'));
  }, [saved]);
  if (!ready) return null;
  const count = (k) => state.live?.[k]?.value ?? '';
  const setCount = (k, v) => update((s) => { s.live[k] = { value: v === '' ? '' : Math.max(0, Math.min(100000, Number(v) || 0)), at: Date.now() }; });
  const own = Object.values(state.solved || {}).filter((x) => x?.status === 'solved').length;
  return (
    <section className="grid-2">
      <div className="card" style={{ display: 'grid', gap: 10 }}>
        <h3>Codeforces</h3>
        <form className="row" style={{ gap: 8 }} onSubmit={(e) => { e.preventDefault(); update((s) => { s.live.cfHandle = { value: handle.trim(), at: Date.now() }; }); }}>
          <input className="input" style={{ flex: 1 }} value={handle} onChange={(e) => setHandle(e.target.value)} placeholder="Your handle" aria-label="Codeforces handle" maxLength={24} />
          <button type="submit" className="btn small primary">Save</button>
        </form>
        {err && <p className="notice">{err}</p>}
        {cf && (
          <div className="chips">
            <span className="pill accent">Rating {cf.rating ?? 'unrated'}</span>
            {cf.maxRating && <span className="pill gold">Max {cf.maxRating} · {cf.maxRank}</span>}
            <span className="pill good">{cf.solved} solved</span>
            <a className="pill" href={'https://codeforces.com/profile/' + cf.handle} target="_blank" rel="noopener noreferrer">Profile ↗</a>
          </div>
        )}
      </div>
      <div className="card" style={{ display: 'grid', gap: 10 }}>
        <h3>Problems solved</h3>
        <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
          <label className="field" style={{ flex: 1, minWidth: 110 }}>LeetCode<input className="input" type="number" min="0" inputMode="numeric" value={count('leetcode')} onChange={(e) => setCount('leetcode', e.target.value)} /></label>
          <label className="field" style={{ flex: 1, minWidth: 110 }}>GeeksforGeeks<input className="input" type="number" min="0" inputMode="numeric" value={count('gfg')} onChange={(e) => setCount('gfg', e.target.value)} /></label>
        </div>
        <p className="count">Here: {own} · Total: {own + (Number(count('leetcode')) || 0) + (Number(count('gfg')) || 0) + (cf?.solved || 0)}. Those sites have no open API, so update their counts by hand.</p>
      </div>
    </section>
  );
}
