// Exam tracks (TCS NQT, Deloitte NLA): patterns come from content/exams.json, so a pattern change is a JSON edit.
import config from '@shared/content/exams.json';
import index from '@/generated/content-index.json';
import { stamp } from './dates';

export const exams = config.exams;
export const examNote = config.note;
export const examUpdated = config.updated;
export const examById = Object.fromEntries(exams.map((e) => [e.id, e]));
export const partById = Object.fromEntries(exams.flatMap((e) => e.parts.map((p) => [p.id, { ...p, exam: e }])));
export const SOURCES_URL = 'https://github.com/heyyhemannn/prep_placement/blob/main/campus-to-code/docs/SOURCES.md';

const rv = (ids) => ids.map((i) => 'reasoning-verbal:' + i);
export const VERBAL = rv(['sentence-correction', 'tenses-voice-speech', 'articles-prepositions-agreement', 'vocabulary', 'fill-in-blanks-cloze', 'reading-comprehension', 'para-jumbles', 'grammar-essentials']);
export const REASONING = rv(['number-letter-series', 'coding-decoding', 'blood-relations', 'directions', 'syllogisms', 'statements-assumptions-conclusions', 'seating-arrangements', 'puzzles', 'data-sufficiency', 'analogy-classification', 'inequalities', 'selection-decision-making', 'clocks-calendars', 'cubes-dice', 'visual-patterns']);
const moduleKeys = (id) => (index.modules.find((m) => m.id === id)?.topics || []).map((t) => id + ':' + t.id);
export const QUANT = moduleKeys('aptitude');
export const TECHNICAL = ['dsa', 'os-dbms', 'networks-coa', 'engineering', 'c-cpp', 'java-python', 'programming'].flatMap(moduleKeys);

// Which topics feed each section. Advanced sections draw the harder questions from the same topics.
export const SECTION_TOPICS = {
  verbal: VERBAL, english: VERBAL, reasoning: REASONING, quant: QUANT,
  'adv-quant-reasoning': [...QUANT, ...REASONING], 'quant-logical': [...QUANT, ...REASONING], technical: TECHNICAL,
};
export const sectionOf = (key) => (VERBAL.includes(key) ? 'Verbal' : REASONING.includes(key) ? 'Reasoning' : QUANT.includes(key) ? 'Quant' : 'Technical');

export const topicMeta = (key) => {
  const [m, t] = key.split(':');
  return index.modules.find((x) => x.id === m)?.topics.find((x) => x.id === t)?.meta || null;
};
export const allTopics = index.modules.flatMap((m) => m.topics.map((t) => ({ key: m.id + ':' + t.id, title: t.title, module: m.title, meta: t.meta })));
const partIds = (exam) => exam.parts.map((p) => p.id);
export const examTopics = (exam) => allTopics.filter((t) => t.meta?.exams?.some((e) => partIds(exam).includes(e)));

// ---- Picking questions ---------------------------------------------------------------------------
// A passage (reading set, puzzle, data table) stays together, so the questions on it are never split.
export function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
export function shuffle(list, rnd = Math.random) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function units(pool) {
  const groups = new Map();
  for (const d of pool) { const k = d.passage ? 'p:' + d.passage.slice(0, 80) : 'q:' + d.topic + d.q; (groups.get(k) || groups.set(k, []).get(k)).push(d); }
  return [...groups.values()];
}
export function pick(pool, count, rnd = Math.random, prefer = () => 0) {
  const out = [];
  const list = shuffle(units(pool), rnd).sort((a, b) => prefer(b[0]) - prefer(a[0]));
  for (const u of list) {
    if (out.length >= count) break;
    out.push(...u.slice(0, count - out.length));
  }
  return out;
}
export function sectionPool(drills, section, partId) {
  const topics = new Set(SECTION_TOPICS[section.id] || []);
  const pool = drills.filter((d) => topics.has(d.topic));
  const tagged = pool.filter((d) => d.exams.includes(partId));
  return tagged.length >= section.questions ? tagged : pool;
}

// ---- Readiness -----------------------------------------------------------------------------------
// Answers come from exam mocks and the daily mix (state.mockRuns[*].topics = { key: [right, total, seconds] }).
export function answerStats(state, keys, sinceDays = 45) {
  const since = Date.now() - sinceDays * 86400000;
  const want = new Set(keys);
  let right = 0, total = 0, seconds = 0;
  const byTopic = {};
  for (const [ts, r] of Object.entries(state.mockRuns || {})) {
    if (!r?.topics || Number(ts) < since) continue;
    for (const [k, [a, b, s]] of Object.entries(r.topics)) {
      if (!want.has(k)) continue;
      right += a; total += b; seconds += s || 0;
      const t = (byTopic[k] ??= { right: 0, total: 0 }); t.right += a; t.total += b;
    }
  }
  return { right, total, seconds, accuracy: total ? right / total : null, perQuestion: total ? seconds / total : null, byTopic };
}

export function readiness(state, exam) {
  const topics = examTopics(exam);
  const done = topics.filter((t) => state.topicReviews?.[t.key]?.stage).length;
  const coverage = topics.length ? done / topics.length : 0;
  const sections = exam.parts.flatMap((p) => p.sections.filter((s) => s.kind === 'mcq').map((s) => {
    const st = answerStats(state, SECTION_TOPICS[s.id] || []);
    const target = (s.minutes * 60) / s.questions;
    return { ...s, part: p.id, target, ...st, speed: st.perQuestion ? Math.min(1, target / st.perQuestion) : null };
  }));
  const answered = sections.reduce((n, s) => n + s.total, 0);
  const acc = answered ? sections.reduce((n, s) => n + s.right, 0) / answered : null;
  const timed = sections.filter((s) => s.speed != null);
  const speed = timed.length ? timed.reduce((n, s) => n + s.speed * s.total, 0) / timed.reduce((n, s) => n + s.total, 0) : null;
  const byTopic = {};
  for (const s of sections) for (const [k, v] of Object.entries(s.byTopic)) { const t = (byTopic[k] ??= { right: 0, total: 0 }); t.right += v.right; t.total += v.total; }
  const weak = Object.entries(byTopic).filter(([, v]) => v.total >= 3).map(([k, v]) => ({ key: k, acc: v.right / v.total, total: v.total })).sort((a, b) => a.acc - b.acc).slice(0, 6);
  // The score is shown only with enough answers, and the formula is printed next to it.
  const score = answered >= 20 ? Math.round(100 * (0.4 * coverage + 0.4 * acc + 0.2 * (speed ?? 0))) : null;
  return { topics: topics.length, done, coverage, sections, answered, accuracy: acc, speed, weak, score };
}

// ---- Study plan to the exam date -----------------------------------------------------------------
// Tier A first, then B, then C; high-frequency topics first inside a tier; prerequisites always before.
const tierRank = { A: 0, B: 1, C: 2 }, weightRank = { high: 0, med: 1, low: 2 };
export function examPlan(state, exam, dateISO, hoursPerDayCap = 4) {
  const daysLeft = dateISO ? Math.max(0, Math.round((Date.parse(dateISO + 'T00:00:00+05:30') - Date.now()) / 86400000)) : null;
  const open = examTopics(exam).filter((t) => !state.topicReviews?.[t.key]?.stage);
  const sorted = open.sort((a, b) => tierRank[a.meta.tier] - tierRank[b.meta.tier] || weightRank[a.meta.weight] - weightRank[b.meta.weight] || a.meta.hours - b.meta.hours);
  const placed = [], seen = new Set();
  const visit = (t, depth = 0) => {
    if (seen.has(t.key) || depth > 8) return;
    for (const p of t.meta.prereqs || []) { const pt = sorted.find((x) => x.key === p); if (pt) visit(pt, depth + 1); }
    seen.add(t.key); placed.push(t);
  };
  sorted.forEach((t) => visit(t));
  const hours = (list) => list.reduce((n, t) => n + t.meta.hours, 0);
  // The last 3 days before the exam stay free for full mocks and revision.
  const studyDays = daysLeft == null ? null : Math.max(1, daysLeft - 3);
  const budget = studyDays == null ? Infinity : studyDays * hoursPerDayCap;
  let list = placed, dropped = [];
  // Too little time: drop rarely asked Tier B topics, then medium-frequency Tier B; Tier A always stays.
  for (const w of ['low', 'med']) {
    if (hours(list) <= budget) break;
    const cut = list.filter((t) => t.meta.tier !== 'A' && t.meta.weight === w);
    dropped = [...dropped, ...cut]; list = list.filter((t) => !cut.includes(t));
  }
  const total = hours(list);
  const perDay = studyDays ? Math.min(hoursPerDayCap, Math.max(1, Math.ceil((total / studyDays) * 2) / 2)) : 2;
  // A topic goes on the day where its first hour falls, so days average perDay hours.
  const days = [];
  let used = 0;
  for (const t of list) { const d = Math.floor(used / perDay + 1e-9); (days[d] ??= []).push(t); used += t.meta.hours; }
  const filled = days.filter(Boolean);
  return { daysLeft, perDay, total, days: filled, dropped, fits: studyDays == null || filled.length <= studyDays };
}

export const todayStamp = () => stamp();
