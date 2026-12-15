// Writes src/generated/content-index.json: a small table of contents for every module and problem,
// so menus render instantly while the full JSON for a module loads only when it is opened.
import { readFileSync, readdirSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const web = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const content = path.resolve(web, '..', 'content');
const order = ['programming', 'c-cpp', 'java-python', 'dsa', 'os-dbms', 'networks-coa', 'engineering', 'aiml', 'python-ds', 'aptitude', 'reasoning-verbal', 'interview'];
const NOT_MODULES = new Set(['exams.json', 'meta.json']);
const meta = existsSync(path.join(content, 'meta.json')) ? JSON.parse(readFileSync(path.join(content, 'meta.json'), 'utf8')).topics : {};
// Drill counts per topic, so lists can show how much timed practice exists without loading the banks.
const drillCount = {};
const ddir = path.join(content, 'drills');
if (existsSync(ddir)) for (const f of readdirSync(ddir).filter((f) => f.endsWith('.json'))) for (const d of JSON.parse(readFileSync(path.join(ddir, f), 'utf8')).drills) drillCount[d.topic] = (drillCount[d.topic] || 0) + 1;
const modules = [];
for (const f of readdirSync(content).filter((f) => f.endsWith('.json') && !NOT_MODULES.has(f))) {
  const m = JSON.parse(readFileSync(path.join(content, f), 'utf8'));
  if (m.id !== f.replace(/\.json$/, '')) throw Error(f + ': file name must match module id ' + m.id);
  modules.push({
    id: m.id, title: m.title, summary: m.summary, icon: m.icon, sections: m.sections,
    topics: m.topics.map((t) => ({ id: t.id, title: t.title, section: t.section, level: t.level, questions: t.practice.length, drills: drillCount[m.id + ':' + t.id] || 0, meta: meta[m.id + ':' + t.id] || null })),
  });
}
modules.sort((a, b) => (order.indexOf(a.id) + 1 || 99) - (order.indexOf(b.id) + 1 || 99));
const problems = [];
const pdir = path.join(content, 'problems');
if (existsSync(pdir)) for (const f of readdirSync(pdir).filter((f) => f.endsWith('.json')).sort()) {
  const data = JSON.parse(readFileSync(path.join(pdir, f), 'utf8'));
  for (const p of data.problems) problems.push({ id: p.id, title: p.title, topic: p.topic, pattern: p.pattern, difficulty: p.difficulty, file: f.replace(/\.json$/, '') });
}
mkdirSync(path.join(web, 'src', 'generated'), { recursive: true });
writeFileSync(path.join(web, 'src', 'generated', 'content-index.json'), JSON.stringify({ modules, problems }));
console.log('Content index: ' + modules.length + ' modules, ' + modules.reduce((n, m) => n + m.topics.length, 0) + ' topics, ' + problems.length + ' problems');
