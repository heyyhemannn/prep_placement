// Moves checked topic batches from content/_incoming/ into their modules, then deletes the batch files.
// Topics go right after the last existing topic of the same section, so each section keeps its own order.
// Run node content/check.mjs first; this script refuses ids that already exist.
import { readFileSync, readdirSync, writeFileSync, unlinkSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const inc = path.join(dir, '_incoming');
if (!existsSync(inc)) process.exit(0);
for (const name of readdirSync(inc).filter((f) => f.endsWith('.json')).sort()) {
  const batch = JSON.parse(readFileSync(path.join(inc, name), 'utf8'));
  const file = path.join(dir, batch.module + '.json');
  const raw = readFileSync(file, 'utf8');
  const m = JSON.parse(raw);
  const have = new Set(m.topics.map((t) => t.id));
  for (const t of batch.topics) {
    if (have.has(t.id)) throw Error(name + ': ' + t.id + ' already exists in ' + batch.module);
    let at = -1;
    m.topics.forEach((x, i) => { if (x.section === t.section) at = i; });
    m.topics.splice(at < 0 ? m.topics.length : at + 1, 0, t);
    have.add(t.id);
  }
  for (const r of batch.roadmapAdd || []) {
    const tier = m.roadmap.find((x) => x.tier === r.tier);
    if (!tier) throw Error(name + ': roadmap tier not found: ' + r.tier);
    for (const id of r.add) if (!tier.topics.includes(id)) tier.topics.push(id);
  }
  // Keep the file's existing indentation style.
  const indent = /\n( +)"/.exec(raw)?.[1].length ?? 2;
  writeFileSync(file, JSON.stringify(m, null, indent) + '\n');
  unlinkSync(path.join(inc, name));
  console.log(`Merged ${batch.topics.length} topics from ${name} into ${batch.module}.json`);
}
