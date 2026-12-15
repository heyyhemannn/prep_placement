import { PROJECT_URL, PUBLISHABLE_KEY, cloudClient } from './cloud';
import { industryList } from './shared';

const CACHE = 'campus-news-react';
// Feed thumbnails are often tiny; ask the image CDNs for a card-sized version.
function sharpen(url) {
  if (!/^https:\/\//.test(url || '')) return null;
  return url.replace(/(ichef\.bbci\.co\.uk\/ace\/standard\/)\d+\//, '$1976/').replace(/-\d+x\d+(\.(jpe?g|png|webp))(\?|$)/i, '$1$3');
}
// Home pages of every source the server reads, for the sources panel.
export const newsSources = [
  ['BBC Technology', 'https://www.bbc.com/innovation/technology'], ['Ars Technica', 'https://arstechnica.com/'], ['WIRED', 'https://www.wired.com/category/business/'],
  ['TechCrunch', 'https://techcrunch.com/'], ['Google AI', 'https://blog.google/technology/ai/'], ['OpenAI', 'https://openai.com/news/'],
  ['Microsoft', 'https://news.microsoft.com/source/'], ['AWS ML', 'https://aws.amazon.com/blogs/machine-learning/'], ['NVIDIA', 'https://blogs.nvidia.com/'],
  ['DEV Community', 'https://dev.to/'],
];
const plain = (v) => String(v || '').replace(/<[^>]*>/g, ' ').replace(/&#?\w+;/g, (m) => ({ '&amp;': '&', '&quot;': '"', '&#39;': "'", '&lt;': '<', '&gt;': '>', '&nbsp;': ' ' }[m] || ' ')).replace(/\s+/g, ' ').trim();

export function readCache() { try { return JSON.parse(localStorage.getItem(CACHE)) || null; } catch { return null; } }

// Developer articles straight from DEV (CORS-enabled, with cover images). One request, shared for two minutes.
let devCache = { at: 0, list: null };
async function fetchDev(force = false) {
  if (!force && devCache.list && Date.now() - devCache.at < 120000) return devCache.list;
  const r = await fetch('https://dev.to/api/articles?per_page=40&tags=ai,machinelearning,python,java,webdev,career', { cache: 'no-store', signal: AbortSignal.timeout(8000) });
  if (!r.ok) return devCache.list || [];
  const list = (await r.json()).filter((a) => /^https:\/\//.test(a.url)).map((a) => ({
    source: 'DEV Community', title: plain(a.title), url: a.url, summary: plain(a.description), image: a.cover_image || a.social_image || null,
    timestamp: Date.parse(a.published_at) || 0,
  }));
  devCache = { at: Date.now(), list };
  return list;
}

// Ask the server to fetch every source now. It runs within about 20 seconds and realtime announces the result.
export async function requestRefresh() {
  const r = await fetch(PROJECT_URL + '/rest/v1/rpc/request_news_refresh', { method: 'POST', headers: { apikey: PUBLISHABLE_KEY, 'Content-Type': 'application/json' }, body: '{}', signal: AbortSignal.timeout(8000) });
  return r.ok;
}

export async function fetchNews(force = false) {
  const [response, dev] = await Promise.all([
    fetch(PROJECT_URL + '/rest/v1/tech_editions?select=source,updated_at,stories', { headers: { apikey: PUBLISHABLE_KEY }, cache: 'no-store', signal: AbortSignal.timeout(15000) }),
    fetchDev(force).catch(() => devCache.list || []),
  ]);
  if (!response.ok) throw Error('News service returned ' + response.status);
  const rows = await response.json();
  const incoming = [...dev, ...rows.flatMap((row) => (row.stories || []).filter((s) => /^https:\/\//.test(s.url)).map((s) => ({
    source: row.source, title: plain(s.title), url: s.url, summary: plain(s.summary), image: sharpen(s.image),
    timestamp: Date.parse(s.published) || 0,
  })))];
  if (!incoming.length) throw Error('No stories yet');
  const old = readCache()?.items || [];
  // Newest first; stories older than a week drop out.
  const week = Date.now() - 7 * 86400000;
  const items = industryList([...incoming, ...old].filter((x) => x.timestamp >= week)).sort((a, b) => b.timestamp - a.timestamp).slice(0, 160).map(({ source, title, url, summary, image, timestamp, category, question, company, lesson }) => ({ source, title, url, summary, image: image && sharpen(image), timestamp, category, question, company, lesson }));
  const feed = { checked: Math.max(0, ...rows.map((r) => Date.parse(r.updated_at))), fetched: Date.now(), sources: new Set(incoming.map((x) => x.source)).size, items };
  try { localStorage.setItem(CACHE, JSON.stringify(feed)); } catch {}
  return feed;
}

// The server refreshes its sources every 10 minutes (and on request) and announces each change over realtime.
export function watchNews(onChange) {
  const client = cloudClient();
  let timer;
  const channel = client.channel('news-board-' + Math.random().toString(36).slice(2))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'tech_editions' }, () => { clearTimeout(timer); timer = setTimeout(onChange, 1500); })
    .subscribe();
  return () => { clearTimeout(timer); client.removeChannel(channel); };
}

