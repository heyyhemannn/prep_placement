// Writes content/meta.json: depth tier, target exams, frequency weight, study hours and prerequisites for every topic.
// Edit the tables below, then run: node content/make-meta.mjs && node content/check.mjs
// Tier A = exam-critical (speed drills), B = strong concepts (MCQ depth), C = interview depth only.
// Weights are editorial estimates from the reported TCS NQT / Deloitte NLA patterns (docs/SOURCES.md), not official data.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const F = 'tcs-foundation', ADV = 'tcs-advanced', NLA = 'deloitte-nla';
const APT = [F, ADV, NLA];         // aptitude and reasoning: every track
const VERB = [F, NLA];             // verbal: Foundation and NLA English
const TECH = [NLA];                // computer fundamentals: NLA technical section
const CODE = [ADV, NLA];           // coding rounds
const LANG = [NLA, F];             // output/error questions on C, Java, Python

// [tier, exams, weight, hours, prereqs?]
const T = {
  // Quant
  'aptitude:number-system': ['A', APT, 'high', 4], 'aptitude:simplification': ['A', APT, 'high', 2],
  'aptitude:percentages': ['A', APT, 'high', 3], 'aptitude:profit-loss': ['A', APT, 'high', 3, ['aptitude:percentages']],
  'aptitude:ratio-proportion': ['A', APT, 'high', 2], 'aptitude:averages': ['A', APT, 'high', 2],
  'aptitude:problems-on-ages': ['A', APT, 'med', 1.5, ['aptitude:ratio-proportion']], 'aptitude:partnership': ['A', APT, 'med', 1.5, ['aptitude:ratio-proportion']],
  'aptitude:mixtures-alligation': ['A', APT, 'med', 2, ['aptitude:averages']], 'aptitude:interest': ['A', APT, 'high', 3, ['aptitude:percentages']],
  'aptitude:time-work': ['A', APT, 'high', 3], 'aptitude:time-speed-distance': ['A', APT, 'high', 4],
  'aptitude:permutations-combinations': ['A', APT, 'high', 4], 'aptitude:probability': ['A', APT, 'high', 3, ['aptitude:permutations-combinations']],
  'aptitude:data-interpretation': ['A', APT, 'high', 3, ['aptitude:percentages']],
  'aptitude:progressions': ['B', APT, 'med', 2], 'aptitude:logarithms-equations': ['B', [ADV, NLA], 'med', 2],
  'aptitude:geometry': ['B', APT, 'med', 3], 'aptitude:mensuration': ['B', APT, 'med', 3, ['aptitude:geometry']],
  // Reasoning
  'reasoning-verbal:number-letter-series': ['A', APT, 'high', 2], 'reasoning-verbal:coding-decoding': ['A', APT, 'high', 2],
  'reasoning-verbal:blood-relations': ['A', APT, 'high', 2], 'reasoning-verbal:directions': ['A', APT, 'high', 1.5],
  'reasoning-verbal:seating-arrangements': ['A', APT, 'high', 4], 'reasoning-verbal:syllogisms': ['A', APT, 'high', 2],
  'reasoning-verbal:puzzles': ['A', APT, 'high', 4, ['reasoning-verbal:seating-arrangements']], 'reasoning-verbal:data-sufficiency': ['A', APT, 'med', 2],
  'reasoning-verbal:analogy-classification': ['A', APT, 'med', 1.5], 'reasoning-verbal:inequalities': ['A', APT, 'med', 1.5],
  'reasoning-verbal:selection-decision-making': ['B', [ADV, NLA], 'low', 2], 'reasoning-verbal:statements-assumptions-conclusions': ['B', APT, 'med', 2],
  'reasoning-verbal:clocks-calendars': ['B', APT, 'med', 2], 'reasoning-verbal:cubes-dice': ['B', APT, 'low', 1.5],
  'reasoning-verbal:visual-patterns': ['B', [F, NLA], 'med', 1.5],
  // Verbal
  'reasoning-verbal:reading-comprehension': ['A', VERB, 'high', 3], 'reasoning-verbal:sentence-correction': ['A', VERB, 'high', 3, ['reasoning-verbal:grammar-essentials']],
  'reasoning-verbal:fill-in-blanks-cloze': ['A', VERB, 'high', 2], 'reasoning-verbal:vocabulary': ['A', VERB, 'high', 3],
  'reasoning-verbal:para-jumbles': ['A', VERB, 'med', 2], 'reasoning-verbal:grammar-essentials': ['A', VERB, 'high', 3],
  'reasoning-verbal:tenses-voice-speech': ['A', VERB, 'med', 2, ['reasoning-verbal:grammar-essentials']], 'reasoning-verbal:articles-prepositions-agreement': ['A', VERB, 'med', 2],
  'reasoning-verbal:email-writing': ['C', [], 'low', 1], 'reasoning-verbal:verbal-communication': ['C', [], 'low', 1],
  // C
  'c-cpp:c-basics': ['A', LANG, 'high', 2], 'c-cpp:c-operators-io': ['A', LANG, 'high', 3, ['c-cpp:c-basics']],
  'c-cpp:c-control-flow': ['A', [...LANG, ADV], 'high', 2, ['c-cpp:c-operators-io']], 'c-cpp:c-functions-recursion': ['A', LANG, 'high', 3, ['c-cpp:c-control-flow']],
  'c-cpp:c-arrays-strings': ['A', LANG, 'high', 3, ['c-cpp:c-control-flow']], 'c-cpp:c-pointers': ['A', LANG, 'high', 4, ['c-cpp:c-arrays-strings']],
  'c-cpp:c-pointers-functions': ['A', LANG, 'high', 3, ['c-cpp:c-pointers']], 'c-cpp:c-storage-classes': ['A', LANG, 'med', 2],
  'c-cpp:c-structs': ['B', LANG, 'med', 2, ['c-cpp:c-pointers']], 'c-cpp:c-dynamic-memory': ['B', LANG, 'med', 2, ['c-cpp:c-pointers']],
  'c-cpp:c-preprocessor': ['B', LANG, 'med', 1.5], 'c-cpp:c-bitwise': ['B', LANG, 'med', 2], 'c-cpp:c-undefined-behaviour': ['B', [NLA], 'low', 1.5],
  'c-cpp:c-file-io': ['B', [NLA], 'low', 1.5], 'c-cpp:c-data-structures': ['B', [NLA, ADV], 'med', 4, ['c-cpp:c-dynamic-memory', 'c-cpp:c-structs']],
  // Java
  'java-python:java-basics': ['A', LANG, 'high', 2], 'java-python:java-oop': ['A', LANG, 'high', 3, ['java-python:java-basics']],
  'java-python:java-classes-constructors': ['A', LANG, 'high', 3, ['java-python:java-basics']], 'java-python:java-inheritance-polymorphism': ['A', LANG, 'high', 3, ['java-python:java-classes-constructors']],
  'java-python:java-strings': ['A', LANG, 'high', 2], 'java-python:java-wrappers-core-apis': ['A', LANG, 'med', 2],
  'java-python:java-exceptions': ['A', LANG, 'high', 2], 'java-python:java-collections': ['B', [NLA], 'high', 4, ['java-python:java-generics']],
  'java-python:java-generics': ['B', [NLA], 'med', 2], 'java-python:java-nested-object-methods': ['B', [NLA], 'med', 2, ['java-python:java-oop']],
  'java-python:java-lambdas-optional': ['B', [NLA], 'low', 2], 'java-python:java-streams': ['B', [NLA], 'med', 2, ['java-python:java-lambdas-optional']],
  'java-python:java-io-serialization': ['C', [], 'low', 1.5], 'java-python:java-multithreading': ['B', [NLA], 'med', 3], 'java-python:java-jvm': ['C', [], 'low', 2],
  // Python
  'java-python:python-basics': ['A', LANG, 'high', 2], 'java-python:python-syntax-strings': ['A', LANG, 'high', 3],
  'java-python:python-data-structures': ['A', LANG, 'high', 3], 'java-python:python-functions': ['A', LANG, 'high', 2],
  'java-python:python-comprehensions': ['A', LANG, 'med', 1.5], 'java-python:python-oop': ['A', LANG, 'high', 3, ['java-python:python-functions']],
  'java-python:python-exceptions': ['B', [NLA], 'med', 1.5], 'java-python:python-stdlib': ['B', [NLA], 'med', 2],
  'java-python:python-decorators': ['B', [NLA], 'med', 2, ['java-python:python-functions']], 'java-python:python-generators': ['B', [NLA], 'med', 2],
  'java-python:python-modules-environments': ['C', [], 'low', 1.5], 'java-python:python-files-formats-logging': ['B', [NLA], 'low', 2],
  'java-python:python-regex-datetime-typing': ['C', [], 'low', 2], 'java-python:python-closures-context-managers': ['B', [NLA], 'low', 2, ['java-python:python-functions']],
  'java-python:python-concurrency': ['C', [], 'low', 3], 'java-python:python-internals': ['C', [], 'low', 3], 'java-python:python-testing-performance': ['C', [], 'low', 2],
  'java-python:language-comparison': ['B', [NLA], 'med', 1],
  // DSA
  'dsa:complexity': ['A', [NLA, ADV], 'high', 3], 'dsa:arrays': ['A', CODE, 'high', 4], 'dsa:strings': ['A', CODE, 'high', 4],
  'dsa:number-theory': ['A', CODE, 'high', 3], 'dsa:sorting': ['A', CODE, 'high', 3], 'dsa:binary-search': ['A', CODE, 'high', 3, ['dsa:sorting']],
  'dsa:hashing': ['A', CODE, 'high', 3], 'dsa:recursion': ['A', CODE, 'high', 3], 'dsa:stacks': ['A', CODE, 'high', 2],
  'dsa:queues': ['B', CODE, 'med', 2], 'dsa:linked-lists': ['B', CODE, 'med', 3], 'dsa:two-pointers': ['B', CODE, 'med', 2, ['dsa:arrays']],
  'dsa:sliding-window': ['B', CODE, 'med', 2, ['dsa:arrays']], 'dsa:prefix-sums': ['B', CODE, 'med', 2, ['dsa:arrays']],
  'dsa:trees': ['B', CODE, 'med', 4, ['dsa:recursion']], 'dsa:bst': ['B', CODE, 'med', 2, ['dsa:trees']], 'dsa:heaps': ['B', CODE, 'med', 2],
  'dsa:greedy': ['B', CODE, 'med', 3, ['dsa:sorting']], 'dsa:dynamic-programming': ['B', [ADV], 'med', 6, ['dsa:recursion']],
  'dsa:bit-manipulation': ['B', CODE, 'low', 2], 'dsa:graphs': ['C', [ADV], 'low', 5, ['dsa:queues']], 'dsa:backtracking': ['C', [ADV], 'low', 3, ['dsa:recursion']],
  'dsa:tries': ['C', [], 'low', 2], 'dsa:shortest-paths': ['C', [], 'low', 3, ['dsa:graphs']], 'dsa:union-find': ['C', [], 'low', 2], 'dsa:segment-tree': ['C', [], 'low', 3],
  // OS / DBMS
  'os-dbms:sql-basics': ['A', TECH, 'high', 3], 'os-dbms:sql-joins': ['A', TECH, 'high', 3, ['os-dbms:sql-basics']],
  'os-dbms:normalization': ['A', TECH, 'high', 2, ['os-dbms:relational-model']], 'os-dbms:transactions': ['A', TECH, 'high', 2],
  'os-dbms:processes': ['A', TECH, 'high', 2], 'os-dbms:cpu-scheduling': ['A', TECH, 'high', 3, ['os-dbms:processes']],
  'os-dbms:deadlocks': ['A', TECH, 'high', 2], 'os-dbms:memory-management': ['A', TECH, 'high', 3], 'os-dbms:virtual-memory': ['B', TECH, 'med', 2, ['os-dbms:memory-management']],
  'os-dbms:sql-advanced': ['B', TECH, 'med', 3, ['os-dbms:sql-joins']], 'os-dbms:indexing': ['B', TECH, 'med', 2],
  'os-dbms:concurrency-control': ['B', TECH, 'low', 2, ['os-dbms:transactions']], 'os-dbms:nosql': ['C', [], 'low', 1.5],
  'os-dbms:threads': ['B', TECH, 'med', 2], 'os-dbms:synchronization': ['B', TECH, 'med', 3, ['os-dbms:threads']],
  'os-dbms:file-systems': ['B', TECH, 'low', 1.5], 'os-dbms:disk-scheduling': ['B', TECH, 'low', 1.5],
  'os-dbms:os-intro': ['B', TECH, 'med', 1], 'os-dbms:dbms-intro': ['B', TECH, 'med', 1], 'os-dbms:er-model': ['B', TECH, 'med', 1.5], 'os-dbms:relational-model': ['B', TECH, 'med', 1.5],
  // Networks / COA
  'networks-coa:network-models': ['A', TECH, 'high', 2], 'networks-coa:tcp-udp': ['A', TECH, 'high', 2], 'networks-coa:ip-addressing': ['A', TECH, 'high', 2],
  'networks-coa:subnetting': ['B', TECH, 'med', 2, ['networks-coa:ip-addressing']], 'networks-coa:dns': ['B', TECH, 'med', 1], 'networks-coa:http-https': ['B', TECH, 'med', 1.5],
  'networks-coa:network-security': ['B', TECH, 'med', 2], 'networks-coa:routing': ['B', TECH, 'low', 2], 'networks-coa:physical-datalink': ['B', TECH, 'low', 2],
  'networks-coa:flow-congestion-control': ['C', [], 'low', 2], 'networks-coa:number-representation': ['B', TECH, 'med', 1.5],
  'networks-coa:cpu-architecture': ['C', [], 'low', 2], 'networks-coa:pipelining': ['C', [], 'low', 2], 'networks-coa:memory-hierarchy': ['B', TECH, 'low', 1.5],
  'networks-coa:io-interrupts': ['C', [], 'low', 1.5], 'networks-coa:compiler-phases': ['B', TECH, 'low', 1.5], 'networks-coa:parsing-basics': ['C', [], 'low', 2],
  // Engineering
  'engineering:oop-pillars': ['A', TECH, 'high', 2], 'engineering:sdlc': ['B', TECH, 'med', 1.5], 'engineering:cloud-devops-basics': ['B', TECH, 'med', 2],
  'engineering:git': ['B', [NLA], 'low', 1.5], 'engineering:linux': ['B', [NLA], 'low', 2], 'engineering:web-basics': ['B', [NLA], 'low', 1.5],
  'engineering:solid': ['C', [], 'low', 2], 'engineering:design-patterns': ['C', [], 'low', 3], 'engineering:lld-approach': ['C', [], 'low', 3],
  'engineering:hld-fundamentals': ['C', [], 'low', 3], 'engineering:hld-case-studies': ['C', [], 'low', 4], 'engineering:api-design': ['C', [], 'low', 2],
  // Programming foundations (language-neutral)
  'programming:control-flow': ['A', [...LANG, ADV], 'high', 2], 'programming:io': ['A', CODE, 'high', 1], 'programming:operators': ['A', LANG, 'high', 1.5],
  'programming:data-types': ['A', LANG, 'high', 1.5], 'programming:functions': ['A', LANG, 'high', 2], 'programming:recursion': ['A', CODE, 'high', 2],
};
// Topics not listed above: module default [tier, exams, weight, hours].
const DEFAULT = {
  programming: ['B', [NLA], 'med', 1.5], aiml: ['C', [], 'low', 3], 'python-ds': ['C', [], 'low', 3], interview: ['C', [], 'low', 1.5],
  'c-cpp': ['C', [], 'low', 2.5], 'java-python': ['C', [], 'low', 2], dsa: ['C', [], 'low', 3], 'os-dbms': ['B', TECH, 'low', 2],
  'networks-coa': ['C', [], 'low', 2], engineering: ['C', [], 'low', 2], aptitude: ['B', APT, 'low', 2], 'reasoning-verbal': ['B', APT, 'low', 2],
};

const known = new Set(), out = {};
for (const f of readdirSync(dir).filter((f) => f.endsWith('.json') && !['exams.json', 'meta.json'].includes(f)).sort()) {
  const m = JSON.parse(readFileSync(path.join(dir, f), 'utf8'));
  for (const t of m.topics) known.add(m.id + ':' + t.id);
}
// New topics waiting in content/_incoming/ count too, so metadata is complete before they are merged.
const inc = path.join(dir, '_incoming');
try { for (const f of readdirSync(inc).filter((f) => f.endsWith('.json'))) { const b = JSON.parse(readFileSync(path.join(inc, f), 'utf8')); for (const t of b.topics) known.add(b.module + ':' + t.id); } } catch { /* no batches */ }
for (const k of [...known].sort()) {
  const [tier, exams, weight, hours, prereqs = []] = T[k] || DEFAULT[k.split(':')[0]] || ['C', [], 'low', 2];
  out[k] = { tier, exams: [...new Set(exams)], weight, hours, prereqs: prereqs.filter((p) => known.has(p)) };
}
const waiting = Object.keys(T).filter((k) => !known.has(k));
writeFileSync(path.join(dir, 'meta.json'), JSON.stringify({ note: 'Depth tiers and exam weights are editorial estimates; see docs/SOURCES.md for the exam patterns behind them.', topics: out }, null, 1) + '\n');
const count = (t) => Object.values(out).filter((v) => v.tier === t).length;
console.log(`meta.json: ${known.size} topics (A ${count('A')}, B ${count('B')}, C ${count('C')})` + (waiting.length ? `; not in modules yet: ${waiting.join(', ')}` : ''));
