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

function checkModule(file, m, partial = null) {
  const w = path.basename(file);
  if (!partial) {
    if (!ID.test(m.id || '')) err(w, 'bad module id');
    for (const k of ['title', 'summary']) if (!str(m[k])) err(w, 'missing ' + k);
    if (!icons.includes(m.icon)) err(w, 'icon must be one of: ' + icons.join(' '));
  }
  if (!Array.isArray(m.sections) || !m.sections.length) err(w, 'sections required');
  if (!Array.isArray(m.topics) || !m.topics.length) return err(w, 'topics required');
  const ids = new Set(partial || []);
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
  for (const r of m.roadmap || []) for (const id of r.topics || r.add || []) if (!ids.has(id)) err(w, 'roadmap references unknown topic ' + id);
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

// Timed exam-style question banks: content/drills/<file>.json = { file, drills: [item] } (see SCHEMA.md).
const EXAMS = ['tcs-foundation', 'tcs-advanced', 'deloitte-nla'];
const STYLES = ['concept', 'calc', 'output', 'error', 'complexity', 'sql', 'rc', 'vocab', 'grammar', 'arrangement'];
function checkDrills(file, f, topicIds) {
  const w = 'drills/' + path.basename(file);
  if (!Array.isArray(f.drills) || !f.drills.length) return err(w, 'drills required');
  const seen = new Set();
  f.drills.forEach((d, i) => {
    const dw = w + '#' + (i + 1) + ' (' + d.topic + ')';
    if (topicIds && !topicIds.has(d.topic)) err(dw, 'topic not found');
    if (!str(d.q) || !str(d.why)) err(dw, 'q and why required');
    const key = d.topic + '|' + d.q.trim().toLowerCase() + '|' + (d.passage || '').slice(0, 40);
    if (seen.has(key)) err(dw, 'duplicate question'); seen.add(key);
    if (!Array.isArray(d.options) || d.options.length !== 4 || new Set(d.options.map(String)).size !== 4 || !d.options.every((o) => str(String(o)))) err(dw, 'needs 4 distinct options');
    if (!Number.isInteger(d.answer) || d.answer < 0 || d.answer > 3) err(dw, 'answer must be index 0–3');
    if (!['easy', 'medium', 'hard'].includes(d.level)) err(dw, 'level must be easy|medium|hard');
    if (!STYLES.includes(d.style)) err(dw, 'style must be one of ' + STYLES.join(' '));
    if (!Array.isArray(d.exams) || !d.exams.length || !d.exams.every((e) => EXAMS.includes(e))) err(dw, 'exams must list ' + EXAMS.join(' | '));
    if (!Number.isInteger(d.seconds) || d.seconds < 15 || d.seconds > 300) err(dw, 'seconds 15–300');
    if (d.passage != null && !str(d.passage, 200)) err(dw, 'passage too short');
    if (d.code != null && typeof d.code !== 'string') err(dw, 'code must be a string');
    walkText(dw, { q: d.q, why: d.why, options: d.options });
  });
  return f.drills.length;
}
// Topic metadata: content/meta.json = { "module:topic": { tier, exams, weight, hours, prereqs } }
function checkMeta(meta, topicIds) {
  for (const [k, v] of Object.entries(meta.topics || {})) {
    const w = 'meta.json#' + k;
    if (!topicIds.has(k)) err(w, 'unknown topic');
    if (!['A', 'B', 'C'].includes(v.tier)) err(w, 'tier A|B|C');
    if (!Array.isArray(v.exams) || !v.exams.every((e) => EXAMS.includes(e))) err(w, 'exams');
    if (!['high', 'med', 'low'].includes(v.weight)) err(w, 'weight high|med|low');
    if (!(v.hours > 0 && v.hours <= 20)) err(w, 'hours 0–20');
    if (!Array.isArray(v.prereqs) || !v.prereqs.every((p) => topicIds.has(p))) err(w, 'prereqs must be known topics');
  }
  for (const k of topicIds) if (!meta.topics?.[k]) err('meta.json', 'missing metadata for ' + k);
}

const NOT_MODULES = new Set(['exams.json', 'meta.json']);
const want = process.argv.slice(2).map((f) => path.resolve(f));
const modules = readdirSync(dir).filter((f) => f.endsWith('.json') && !NOT_MODULES.has(f)).map((f) => path.join(dir, f));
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
// Incoming topic batches (content/_incoming/*.json = { module, topics, roadmapAdd }) are checked against their target module.
const idir = path.join(dir, '_incoming');
let incoming = 0;
if (existsSync(idir)) for (const name of readdirSync(idir).filter((f) => f.endsWith('.json'))) {
  const file = path.join(idir, name);
  let f; try { f = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { err(name, 'invalid JSON: ' + e.message); continue; }
  for (const t of f.topics || []) topicIds.add(f.module + ':' + t.id);
  if (want.length && !want.includes(file)) continue;
  const target = modules.find((m) => path.basename(m) === f.module + '.json');
  if (!target) { err(name, 'unknown module ' + f.module); continue; }
  const tm = JSON.parse(readFileSync(target, 'utf8'));
  const existing = tm.topics.map((t) => t.id);
  for (const t of f.topics || []) if (existing.includes(t.id)) err(name, 'topic id already exists in ' + f.module + ': ' + t.id);
  incoming += checkModule(file, { sections: tm.sections, topics: f.topics, roadmap: (f.roadmapAdd || []).map((r) => ({ topics: r.add })) }, existing) || 0;
  for (const r of f.roadmapAdd || []) if (!(tm.roadmap || []).some((x) => x.tier === r.tier)) err(name, 'roadmap tier not found: ' + r.tier);
}
const ddir = path.join(dir, 'drills');
let drills = 0;
if (existsSync(ddir)) for (const name of readdirSync(ddir).filter((f) => f.endsWith('.json'))) {
  const file = path.join(ddir, name);
  if (want.length && !want.includes(file)) continue;
  let f; try { f = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { err(name, 'invalid JSON: ' + e.message); continue; }
  drills += checkDrills(file, f, topicIds) || 0;
}
const metaFile = path.join(dir, 'meta.json');
if (existsSync(metaFile) && (!want.length || want.includes(metaFile))) checkMeta(JSON.parse(readFileSync(metaFile, 'utf8')), topicIds);
if (errors.length) { console.error(errors.slice(0, 80).join('\n') + (errors.length > 80 ? '\n… ' + (errors.length - 80) + ' more' : '')); process.exit(1); }
console.log('Content OK: ' + topics + ' topics, ' + problems + ' problems' + (incoming ? ', ' + incoming + ' incoming topics' : '') + (drills ? ', ' + drills + ' drill questions' : '') + ' checked.');
