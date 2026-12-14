// The full study directory: every subject, its lessons and how progress is recorded.
// Record keys match the classic edition, so progress is shared between both.
import { strands, courses, foundations, arithmetic, learningPath, tracks, roadStages, actAdd, actRemove } from './shared';

export const fix = (s) => String(s ?? '').replace(/\\n/g, '\n');

export const subjects = [
  { key: 'quant', group: 'aptitude', title: 'Quantitative aptitude', blurb: 'Percentages, ratios, time and work, speed, interest, probability and more.', art: 'quant', strand: 'quant', course: 'Aptitude', methods: true },
  { key: 'logic', group: 'aptitude', title: 'Logical reasoning', blurb: 'Series, coding, blood relations, directions, seating and syllogisms.', art: 'logic', strand: 'logic', course: 'Reasoning' },
  { key: 'english', group: 'aptitude', title: 'English', blurb: 'Grammar, vocabulary, reading comprehension and speaking practice.', art: 'english', strand: 'english', course: 'English' },
  { key: 'technical', group: 'tech', title: 'Python, CS & AI', blurb: 'The 32-topic technical track from Python basics to ML and APIs.', art: 'technical', strand: 'technical' },
  { key: 'CN', group: 'cs', title: 'Computer networks', blurb: 'Layers, addressing, subnets, TCP/UDP, DNS and HTTP.', art: 'devices', course: 'CN', cs: true },
  { key: 'OS', group: 'cs', title: 'Operating systems', blurb: 'Processes, threads, scheduling, memory, deadlocks and files.', art: 'technical', course: 'OS', cs: true },
  { key: 'DBMS', group: 'cs', title: 'Database systems', blurb: 'Keys, normalisation, SQL joins, indexes and transactions.', art: 'library', course: 'DBMS', cs: true },
  { key: 'OOPS', group: 'cs', title: 'Object-oriented programming', blurb: 'Classes, encapsulation, inheritance, polymorphism and design.', art: 'logic', course: 'OOPS', cs: true },
  { key: 'Java', group: 'cs', title: 'Java', blurb: 'Types, collections, exceptions, generics and the JVM.', art: 'technical', course: 'Java', cs: true },
  { key: 'Python', group: 'cs', title: 'Python', blurb: 'Data types, functions, comprehensions, OOP and the standard library.', art: 'technical', course: 'Python', cs: true },
  { key: 'C', group: 'cs', title: 'C programming', blurb: 'Pointers, arrays, memory, structs and undefined behaviour.', art: 'technical', course: 'C', cs: true },
  { key: 'ml', group: 'tech', title: 'AI & machine learning', blurb: 'From what learning means to evaluation, deep learning and LLMs, with Python.', art: 'logic', ml: true },
];
export const groups = [
  ['aptitude', 'Aptitude & English', 'gold'],
  ['cs', 'Core computer science', 'accent'],
  ['tech', 'Python, AI & ML', 'blue'],
];
export const subjectByKey = Object.fromEntries(subjects.map((s) => [s.key, s]));

// Every studiable item of a subject with its progress key.
export function subjectItems(s) {
  const items = [];
  if (s.strand) strands[s.strand].items.forEach((it, i) => items.push({ key: s.strand + i, title: it.title }));
  if (s.course) (courses[s.course] || []).forEach((u) => items.push({ key: u.id, title: u.title }));
  if (s.methods) arithmetic.forEach((m, i) => items.push({ key: 'quantPath' + i, title: m[0] }));
  if (s.ml) learningPath.forEach((m, i) => items.push({ key: 'ml' + i, title: m[0] }));
  return items;
}
export const roadItems = (track) => roadStages.filter((s) => s.track === track).flatMap((s) => s.lessons.map((l, i) => ({ key: 'road-' + s.id + '-' + i, title: l[0] })));
export { tracks, roadStages, foundations };

// Toggle a studied record and log it in the activity heatmap (undo on the same day removes it).
export function toggleStudied(update, key, title) {
  update((s) => {
    if (s.studied[key]) { s.studied[key] = false; actRemove(s, 'study', key); }
    else { s.studied[key] = true; actAdd(s, 'study', key, title); }
  });
}
// Stable option order per question so answers do not jump between renders.
export function options(id, answer, others = []) {
  const all = [answer, ...others];
  let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return all.map((o, i) => [((h >> (i * 3)) ^ (i * 2654435761)) >>> 0, o]).sort((a, b) => a[0] - b[0]).map(([, o]) => o);
}
