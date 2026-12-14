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
];
const plain = (v) => String(v || '').replace(/<[^>]*>/g, ' ').replace(/&#?\w+;/g, (m) => ({ '&amp;': '&', '&quot;': '"', '&#39;': "'", '&lt;': '<', '&gt;': '>', '&nbsp;': ' ' }[m] || ' ')).replace(/\s+/g, ' ').trim();

// India time helpers: editions are published at 09:00 and 16:00 IST.
const IST = 5.5 * 3600000;
const istMidnight = (t) => Math.floor((t + IST) / 86400000) * 86400000 - IST;
export function editionsAt(now = Date.now()) {
  const mid = istMidnight(now);
  const nine = mid + 9 * 3600000, four = mid + 16 * 3600000, prevFour = four - 86400000;
  const morning = { key: 'morning', title: 'Morning edition', at: nine, from: prevFour, to: nine };
  const evening = { key: 'evening', title: 'Evening edition', at: four, from: nine, to: four };
  const lastEvening = { ...evening, at: prevFour, from: nine - 86400000, to: prevFour };
  if (now >= four) return { current: evening, previous: morning, next: { title: 'Morning edition', at: nine + 86400000 } };
  if (now >= nine) return { current: morning, previous: lastEvening, next: { title: 'Evening edition', at: four } };
  return { current: lastEvening, previous: { ...morning, at: nine - 86400000, from: prevFour - 86400000, to: nine - 86400000 }, next: { title: 'Morning edition', at: nine } };
}

export function readCache() { try { return JSON.parse(localStorage.getItem(CACHE)) || null; } catch { return null; } }

export async function fetchNews() {
  const response = await fetch(PROJECT_URL + '/rest/v1/tech_editions?select=source,updated_at,stories', { headers: { apikey: PUBLISHABLE_KEY }, cache: 'no-store', signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw Error('News service returned ' + response.status);
  const rows = await response.json();
  const incoming = rows.flatMap((row) => (row.stories || []).filter((s) => /^https:\/\//.test(s.url)).map((s) => ({
    source: row.source, title: plain(s.title), url: s.url, summary: plain(s.summary), image: sharpen(s.image),
    timestamp: Date.parse(s.published) || 0,
  })));
  if (!incoming.length) throw Error('No stories yet');
  const old = readCache()?.items || [];
  const items = industryList([...incoming, ...old]).slice(0, 160).map(({ source, title, url, summary, image, timestamp, category, question, company, lesson }) => ({ source, title, url, summary, image: image && sharpen(image), timestamp, category, question, company, lesson }));
  const feed = { checked: Math.max(...rows.map((r) => Date.parse(r.updated_at))), fetched: Date.now(), items };
  try { localStorage.setItem(CACHE, JSON.stringify(feed)); } catch {}
  return feed;
}

// The server refreshes its sources every 15 minutes and announces each change over realtime.
export function watchNews(onChange) {
  const client = cloudClient();
  let timer;
  const channel = client.channel('news-board-' + Math.random().toString(36).slice(2))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'tech_editions' }, () => { clearTimeout(timer); timer = setTimeout(onChange, 1500); })
    .subscribe();
  return () => { clearTimeout(timer); client.removeChannel(channel); };
}

// Stories for an edition window. A quiet window is topped up with the latest earlier stories, marked as such.
export function editionStories(items, edition, count = 6) {
  const inside = items.filter((x) => x.timestamp >= edition.from && x.timestamp < edition.to);
  const earlier = items.filter((x) => x.timestamp < edition.from).slice(0, Math.max(0, count - inside.length)).map((x) => ({ ...x, earlier: true }));
  return [...inside.slice(0, count), ...earlier];
}
