// Timed exam-style question banks (content/drills/*.json), loaded together on first use and cached.
const files = import.meta.glob('../../../content/drills/*.json', { import: 'default' });
let all;
export function loadDrills() {
  all ??= Promise.all(Object.values(files).map((load) => load())).then((list) => list.flatMap((f) => f.drills));
  return all;
}

// One mock or daily-mix answer sheet → { topics: { key: [right, total, seconds] } } for readiness analytics.
export function tally(items) {
  const topics = {};
  for (const it of items) {
    const t = (topics[it.q.topic] ??= [0, 0, 0]);
    if (it.pick != null) { t[1]++; if (it.pick === it.q.answer) t[0]++; }
    t[2] += Math.round(it.seconds || 0);
  }
  return topics;
}
