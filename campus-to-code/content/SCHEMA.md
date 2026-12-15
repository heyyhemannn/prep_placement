# Content schema

All study content lives in this folder as JSON, one file per module. The React app (`web/`) loads each
file on demand, so adding a topic means editing JSON only. Run the checks after every edit:

```bash
node content/check.mjs          # schema, ids, answers, links
python3 content/check_problems.py   # runs every reference solution against every test
```

## Module file (`<module>.json`)

```jsonc
{
  "id": "dsa",                       // lowercase, a–z 0–9 and '-', unique across modules
  "title": "Data structures & algorithms",
  "summary": "One or two sentences shown on the module card.",
  "icon": "grid",                    // one of the app's icon names (see web/src/components/Icon.jsx)
  "sections": ["Foundations", "Linear structures"],   // display order of topic sections
  "roadmap": [                       // optional: ordered tiers that reference topic ids
    { "tier": "Tier 1 · Foundations", "goal": "…", "topics": ["complexity", "arrays"] }
  ],
  "tables": [                        // optional comparison tables
    { "title": "C vs C++ vs Java vs Python", "columns": ["Aspect", "C", "C++", "Java", "Python"], "rows": [["Typing", "…", "…", "…", "…"]] }
  ],
  "furtherPractice": [{ "label": "LeetCode explore", "url": "https://leetcode.com/explore/" }],
  "topics": [ /* Topic objects, below */ ]
}
```

## Topic

```jsonc
{
  "id": "arrays",                    // unique inside the module; a–z 0–9 '-'
  "title": "Arrays",
  "section": "Linear structures",    // must be one of the module's sections
  "level": "beginner",               // beginner | intermediate | advanced
  "simple": "2–4 plain sentences a first-year student understands.",
  "deep": ["Paragraph 1 …", "Paragraph 2 …"],      // 3–6 paragraphs, precise and interview-grade
  "diagram": "monospace ASCII diagram (optional, max 70 chars wide)",
  "examples": [{ "title": "…", "body": "worked example text", "code": "optional", "lang": "python" }],
  "interview": [{ "q": "Common interview question", "a": "Model answer, 2–5 sentences" }],   // 3–6
  "pitfalls": ["Specific mistake and why it is wrong"],                                      // 3–5
  "practice": [                                                                              // 5–10
    { "type": "mcq", "q": "…", "options": ["A", "B", "C", "D"], "answer": 1, "why": "…" },
    { "type": "short", "q": "…", "answer": "short expected answer", "why": "…" }
  ],
  "flashcards": [{ "front": "…", "back": "…" }],                                             // 3–6
  "links": [{ "label": "Further practice on …", "url": "https://…" }]                        // 0–4, stable public pages only
}
```

Rules: original wording only (never copy text from GeeksforGeeks, LeetCode, IndiaBix or books); link to them as
further practice. No placeholders or TODO. Every MCQ has exactly 4 distinct options and one correct answer.

## Problem file (`problems/<group>.json`)

```jsonc
{
  "group": "arrays-hashing",
  "problems": [{
    "id": "pair-with-sum",           // unique across all problem files
    "title": "Pair with target sum",
    "topic": "dsa:arrays",           // module:topic it practises
    "pattern": "Hashing",
    "difficulty": "easy",            // easy | medium | hard
    "statement": "Original problem statement.",
    "input": "Exact stdin format.",
    "output": "Exact stdout format.",
    "constraints": ["1 ≤ n ≤ 10^5"],
    "samples": [{ "input": "4 9\n2 7 11 15\n", "output": "0 1\n", "explain": "…" }],
    "tests": [{ "input": "…", "output": "…" }],                    // 6–12 hidden tests incl. edge cases
    "hints": ["…", "…"],
    "editorial": "Approach, why it is correct, and the trade-off.",
    "complexity": "O(n) time, O(n) space",
    "solution": { "python": "reference solution reading stdin, writing stdout" }
  }]
}
```

Programs read all input from stdin and print to stdout. The judge compares output after trimming trailing
spaces on each line and trailing blank lines.

## Progress records (synced, same store as the rest of the app)

| Field | Key | Value |
|---|---|---|
| `topicReviews` | `module:topic` | `{ stage, due, at }` – stage 0–4 over 1/3/7/21-day reviews; `due` is an India day number |
| `topicQuiz` | `module:topic` | best practice score `{ right, total, at }` |
| `solved` | problem id | `{ status: "attempted" \| "solved", lang, at, tries }` |
| `code` | `problemId:lang` | your latest source for that language |
| `mockRuns` | timestamp | `{ kind, sections:[{name,right,wrong,skipped}], score, negative, seconds, weak:[topic ids] }` |
| `bookmarks` | `module:topic` or `p:problemId` | `true` |
| `studyNotes` | `module:topic` or `p:problemId` | note text |

Ids never contain `/` because sync keys are `field/id`.

## Drill bank (`drills/<file>.json`) — timed, exam-style MCQs

Drills are the Tier A question banks used by the daily mix, exam-style mocks and readiness analytics. Each item
is a single timed MCQ written in the style of the target exam (original questions, never copied papers).

```jsonc
{
  "file": "quant-1",
  "drills": [{
    "topic": "aptitude:percentages",   // module:topic it practises (must exist)
    "type": "mcq",
    "q": "Question text (plain text; use \n for line breaks).",
    "code": "optional code snippet shown in monospace (output/error questions)",
    "passage": "optional reading passage, 120–300 words (rc questions; repeat the same text for each question on it)",
    "options": ["A", "B", "C", "D"],  // exactly 4 distinct
    "answer": 2,                       // index 0–3
    "why": "Short worked solution or reason (1–3 sentences).",
    "level": "easy",                   // easy | medium | hard (drives adaptive mocks)
    "style": "calc",                   // concept | calc | output | error | complexity | sql | rc | vocab | grammar | arrangement
    "exams": ["tcs-foundation", "deloitte-nla"],   // tcs-foundation | tcs-advanced | deloitte-nla
    "seconds": 60                      // realistic time budget, 15–300
  }]
}
```

Answer positions must be spread across A–D. Numbers in calculation questions must be computed by script.
Code in output/error questions must be compiled or run to confirm the answer.

## Incoming topic batch (`_incoming/<name>.json`)

New topics for an existing module are written here first, checked, then merged into the module by the maintainer:
`{ "module": "c-cpp", "topics": [Topic, …], "roadmapAdd": [{ "tier": "<existing tier name>", "add": ["topic-id"] }] }`.
Topic objects follow the Topic schema above and their `section` must be one of the module's sections.

## Topic metadata (`meta.json`)

`{ "topics": { "module:topic": { "tier": "A", "exams": ["tcs-foundation"], "weight": "high", "hours": 3, "prereqs": ["module:topic"] } } }`
— tier A exam-critical, B strong conceptual, C interview depth. Weights and hours are editorial estimates (see docs/SOURCES.md).

## Exam patterns (`exams.json`)

Section counts and timings for TCS NQT and Deloitte NLA, with sources in docs/SOURCES.md. The app reads this file,
so a pattern change is a JSON edit.

## Topic visuals (`content/visuals/<module>.json`)

Every topic gets 1–2 visuals, drawn by `web/src/components/Visual.jsx` in the app's own style. The first appears under "In simple words", the second under "Deep dive". Reference file: `visuals/programming.json`.

```json
{ "module": "dsa", "visuals": { "<topicId>": [ { "type": "flow", "title": "…", "steps": […], "caption": "…" }, { … } ] } }
```

Common fields: `type`, `title` (≤ 60 chars), optional `caption` (≤ 180). Labels ≤ 28 chars, notes ≤ 70 chars.

| type | data | use it for |
|---|---|---|
| `flow` | `steps`: 3–6 `{label, note?}` | a process in order: compilation, request lifecycle, algorithm steps |
| `cycle` | `steps`: 3–6 `{label, note?}` | something that repeats: SDLC, TCP handshake loop, training loop, event loop |
| `layers` | `layers`: 3–7 `{label, note?}`, top first | stacks: OSI model, memory hierarchy, precedence, abstraction levels |
| `compare` | `columns`: 2–3 `{title ≤ 28, points: 2–5 strings ≤ 70}` | X vs Y: stack vs heap, TCP vs UDP, SQL vs NoSQL, list vs tuple |
| `tree` | `root` ≤ 28, `children`: 2–5 `{label, note?, children?: ≤ 4 strings ≤ 40}` | taxonomies and hierarchies: types of joins, exceptions, ML families |
| `cells` | `cells`: 3–10 `{value ≤ 8, label? ≤ 10}`, `pointers?`: `{name ≤ 10, at: index}`, `note?` ≤ 180 | arrays, strings, memory addresses, stacks/queues, a worked trace |
| `formula` | `items`: 2–5 `{expr ≤ 50, meaning ≤ 80}` | aptitude formulas and shortcuts, complexity facts, key rules |

Rules: content must be correct and match the topic's own text; prefer two different types per topic; no decorative filler (each visual must teach something a reader can check).
