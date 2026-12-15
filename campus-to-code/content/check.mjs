// Validates every content module and problem file against content/SCHEMA.md.
// Usage: node content/check.mjs [file ...]   (no args = all files)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const icons = 'home zap map pad news grid chevron bars book library mountain percent brain code trophy briefcase flame sun moon user check clock play pause x arrow lock layers target external refresh shield star phone search sparkles'.split(' ');
const ID = /^[a-z0-9][a-z0-9-]*$/;
const errors = [];
const err = (where, msg) => errors.push(where + ': ' + msg);
const str = (v, min = 1) => typeof v === 'string' && v.trim().length >= min;
const placeholder = /\b(TODO|TBD|lorem ipsum|placeholder|FIXME)\b|\.\.\.\s*$/i;

function textCheck(where, v) {
  if (typeof v === 'string' && placeholder.test(v)) err(where, 'looks like a placeholder: ' + v.slice(0, 60));
}
function walkText(where, v) {
  if (typeof v === 'string') textCheck(where, v);
  else if (Array.isArray(v)) v.forEach((x, i) => walkText(where + '[' + i + ']', x));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (k !== 'code' && k !== 'diagram') walkText(where + '.' + k, x);
}
function links(where, list) {
  if (list == null) return;
  if (!Array.isArray(list)) return err(where, 'links must be an array');
  for (const l of list) {
    if (!str(l?.label)) err(where, 'link without label');
    if (!/^https:\/\/[^\s]+$/.test(l?.url || '')) err(where, 'link url must be https: ' + l?.url);
  }
}

function checkModule(file, m) {
  const w = path.basename(file);
  if (!ID.test(m.id || '')) err(w, 'bad module id');
  for (const k of ['title', 'summary']) if (!str(m[k])) err(w, 'missing ' + k);
  if (!icons.includes(m.icon)) err(w, 'icon must be one of: ' + icons.join(' '));
  if (!Array.isArray(m.sections) || !m.sections.length) err(w, 'sections required');
  if (!Array.isArray(m.topics) || !m.topics.length) return err(w, 'topics required');
  const ids = new Set();
  for (const t of m.topics) {
    const tw = w + '#' + (t.id || '?');
    if (!ID.test(t.id || '')) err(tw, 'bad topic id');
    if (ids.has(t.id)) err(tw, 'duplicate topic id');
    ids.add(t.id);
    if (!str(t.title)) err(tw, 'title');
    if (!m.sections.includes(t.section)) err(tw, 'section not in module sections: ' + t.section);
    if (!['beginner', 'intermediate', 'advanced'].includes(t.level)) err(tw, 'level');
    if (!str(t.simple, 40)) err(tw, 'simple explanation too short');
    if (!Array.isArray(t.deep) || t.deep.length < 3 || t.deep.length > 6 || !t.deep.every((p) => str(p, 60))) err(tw, 'deep needs 3–6 real paragraphs');
    if (t.diagram != null && (typeof t.diagram !== 'string' || t.diagram.split('\n').some((l) => l.length > 70))) err(tw, 'diagram lines must be ≤ 70 chars');
    if (!Array.isArray(t.examples) || !t.examples.length || !t.examples.every((e) => str(e.title) && str(e.body))) err(tw, 'examples need title and body');
    if (!Array.isArray(t.interview) || t.interview.length < 3 || t.interview.length > 6 || !t.interview.every((x) => str(x.q) && str(x.a, 30))) err(tw, 'interview needs 3–6 q/a');
    if (!Array.isArray(t.pitfalls) || t.pitfalls.length < 3 || t.pitfalls.length > 5 || !t.pitfalls.every((p) => str(p, 15))) err(tw, 'pitfalls needs 3–5');
    if (!Array.isArray(t.practice) || t.practice.length < 5 || t.practice.length > 10) err(tw, 'practice needs 5–10');
    else t.practice.forEach((q, i) => {
      const qw = tw + ' practice ' + (i + 1);
      if (!str(q.q) || !str(q.why)) err(qw, 'q and why required');
      if (q.type === 'mcq') {
        if (!Array.isArray(q.options) || q.options.length !== 4 || new Set(q.options).size !== 4 || !q.options.every((o) => str(String(o)))) err(qw, 'mcq needs 4 distinct options');
        if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) err(qw, 'answer must be index 0–3');
      } else if (q.type === 'short') {
        if (!str(String(q.answer ?? ''))) err(qw, 'short answer required');
      } else err(qw, 'type must be mcq or short');
    });
    if (!Array.isArray(t.practice) || !t.practice.some((q) => q.type === 'mcq')) err(tw, 'at least one mcq');
    if (!Array.isArray(t.flashcards) || t.flashcards.length < 3 || t.flashcards.length > 6 || !t.flashcards.every((c) => str(c.front) && str(c.back))) err(tw, 'flashcards needs 3–6');
    links(tw, t.links);
    walkText(tw, t);
  }
  for (const r of m.roadmap || []) for (const id of r.topics || []) if (!ids.has(id)) err(w, 'roadmap references unknown topic ' + id);
  for (const t of m.tables || []) if (!Array.isArray(t.rows) || !t.rows.every((r) => r.length === t.columns.length)) err(w, 'table row width mismatch in ' + t.title);
  links(w, m.furtherPractice);
  return m.topics.length;
}

const seenProblems = new Set();
function checkProblems(file, f, topicIds) {
  const w = 'problems/' + path.basename(file);
  if (!Array.isArray(f.problems) || !f.problems.length) return err(w, 'problems required');
  for (const p of f.problems) {
    const pw = w + '#' + (p.id || '?');
    if (!ID.test(p.id || '')) err(pw, 'bad id');
    if (seenProblems.has(p.id)) err(pw, 'duplicate problem id');
    seenProblems.add(p.id);
    for (const k of ['title', 'pattern', 'statement', 'input', 'output', 'editorial', 'complexity']) if (!str(p[k])) err(pw, 'missing ' + k);
    if (!['easy', 'medium', 'hard'].includes(p.difficulty)) err(pw, 'difficulty');
    if (topicIds && !topicIds.has(p.topic)) err(pw, 'topic not found: ' + p.topic);
    if (!Array.isArray(p.samples) || !p.samples.length) err(pw, 'samples');
    if (!Array.isArray(p.tests) || p.tests.length < 6) err(pw, 'needs ≥ 6 hidden tests');
    if (!Array.isArray(p.hints) || p.hints.length < 1) err(pw, 'hints');
    if (!str(p.solution?.python)) err(pw, 'python reference solution');
    walkText(pw, { statement: p.statement, editorial: p.editorial, hints: p.hints });
  }
  return f.problems.length;
}

const want = process.argv.slice(2).map((f) => path.resolve(f));
const modules = readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => path.join(dir, f));
const pdir = path.join(dir, 'problems');
const problemFiles = existsSync(pdir) ? readdirSync(pdir).filter((f) => f.endsWith('.json')).map((f) => path.join(pdir, f)) : [];
const topicIds = new Set();
let topics = 0, problems = 0;
for (const file of modules) {
  let m; try { m = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { err(path.basename(file), 'invalid JSON: ' + e.message); continue; }
  for (const t of m.topics || []) topicIds.add(m.id + ':' + t.id);
  if (!want.length || want.includes(file)) topics += checkModule(file, m) || 0;
}
for (const file of problemFiles) {
  let f; try { f = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { err(path.basename(file), 'invalid JSON: ' + e.message); continue; }
  if (!want.length || want.includes(file)) problems += checkProblems(file, f, topicIds.size ? topicIds : null) || 0;
}
if (errors.length) { console.error(errors.slice(0, 80).join('\n') + (errors.length > 80 ? '\n… ' + (errors.length - 80) + ' more' : '')); process.exit(1); }
console.log('Content OK: ' + topics + ' topics, ' + problems + ' problems checked.');
