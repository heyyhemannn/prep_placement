# Architecture

Campus to Code is a static, installable web app. Everything runs in the browser; the only server is the free Supabase project used for sync, the news job and the opt-in leaderboard. There are no paid services and no API keys in the build.

## Folder structure

```
campus-to-code/
├── content/                      Original study content (JSON), shared by any edition
│   ├── SCHEMA.md                 Shape of modules, topics, problems and progress records
│   ├── check.mjs                 Validator: ids, counts, MCQs, links, roadmap references
│   ├── check_problems.py         Runs every reference solution against all tests
│   ├── programming.json          11 syllabus modules, 192 topics
│   ├── c-cpp.json  java-python.json  dsa.json  os-dbms.json  networks-coa.json
│   ├── engineering.json  aiml.json  aptitude.json  reasoning-verbal.json  interview.json
│   └── problems/                 156 coding problems with samples and hidden tests
│       ├── p1-arrays-strings.json   p2-search-recursion-lists.json
│       └── p3-trees-graphs.json     p4-dp-greedy.json
├── plan.js course.js depth.js …  Classic modules: 90-day plan, courses, labs, quests
├── sync.js activity.js           Record format, merge rules and activity log (both editions)
├── supabase.sql                  study_progress table, row-level security, realtime
├── news.sql                      tech_editions table + pg_cron job (every 15 min)
├── leaderboard.sql               Opt-in leaderboard with private invite-code groups
├── index.html app.js styles.css  Classic edition (served under /classic/)
└── web/                          React + Vite edition (the main app)
    ├── public/
    │   ├── sw.js                 Offline cache (study content precached, problems on first open)
    │   └── workers/              py-worker.js (Pyodide) and js-worker.js (sandboxed JS)
    ├── scripts/                  copy-classic, content-index (build-time index), sw-manifest
    └── src/
        ├── App.jsx               Hash routes, every page lazy-loaded
        ├── lib/
        │   ├── store.jsx         Progress state, localStorage + IndexedDB backup, sync engine
        │   ├── cloud.js          Supabase client and realtime sync
        │   ├── idb.js            IndexedDB mirror of progress
        │   ├── content.js        Loads module/problem JSON on demand
        │   ├── review.js         1-3-7-21 spaced repetition and mastery %
        │   └── runner.js         Judge: Pyodide, JS worker, Judge0 CE
        ├── components/           Shell, CodeEditor (CodeMirror 6), DailyBoard, WeeklyReport, …
        └── pages/                Today, Learn, Module, StudyTopic, Reviews, Problems, Problem,
                                  Mock, Leaderboard, Live, News, Progress, Plan, …
```

## Diagram

```mermaid
flowchart LR
  subgraph Browser["Browser / installed PWA"]
    UI["React pages<br/>(lazy routes)"]
    Store["store.jsx<br/>progress state"]
    LS[("localStorage")]
    IDB[("IndexedDB backup")]
    SW["Service worker<br/>offline cache"]
    Py["Pyodide worker<br/>Python"]
    JS["JS worker"]
    UI --> Store --> LS
    Store --> IDB
    UI -- run code --> Py
    UI -- run code --> JS
  end
  Content["content/*.json<br/>bundled at build"] --> UI
  subgraph Supabase["Supabase free tier"]
    SP[("study_progress<br/>RLS + realtime")]
    TE[("tech_editions<br/>pg_cron 15 min")]
    LB[("leaderboard<br/>opt-in, RLS")]
  end
  Store <-- "merge last-writer-wins<br/>realtime push" --> SP
  UI --> TE
  UI <--> LB
  UI -- "C / C++ / Java" --> J0["Judge0 CE<br/>(public, free)"]
  UI --> APIs["Hacker News · dev.to<br/>Codeforces APIs"]
  GH["GitHub Actions"] -- "build + deploy" --> Pages["GitHub Pages"]
  GH -- "psql *.sql" --> Supabase
```

## How the pieces fit

- **Progress records.** Every change goes through `update()` in `store.jsx`. State is saved to localStorage (shared with the classic edition), mirrored to IndexedDB, and queued for sync. Records are `field/id → {at, value}` and merge last-writer-wins per record, so two devices editing different things never conflict. Scores keep the best value, and XP is always recomputed as `10 × sum(best scores)`, so replays and undo can never inflate it.
- **Offline-first.** The service worker precaches the app and all study modules on install. Problem sets (large because of hidden tests) are cached the first time they open, and Pyodide is cached after first use. Sync resumes on `online`, focus and every 60 s.
- **Judging.** Python runs in Pyodide inside a worker; JavaScript runs in a separate worker. Both are killed on timeout. C, C++ and Java are sent as one batch to the public Judge0 CE instance (`ce.judge0.com`), which allows browser requests. Verdicts: AC, WA, TLE, RE, CE. Output comparison ignores trailing spaces and trailing blank lines.
- **Spaced repetition.** Marking a topic complete schedules reviews after 1, 3, 7 and 21 days. "Remembered" advances; "Forgot" restarts at 1 day. Four passed reviews mark a topic mastered. Mock-test mistakes can be pushed into the same review queue.
- **Mastery.** 40% for completing a topic, up to 30% from its best practice score, up to 30% from review progress.
- **Leaderboard.** A row exists only after you join with a nickname. It holds nickname, level, XP, streak and solved count — never email or study records. Private rows are visible only to people who share one of your invite codes (checked in a `security definer` function so the policy does not recurse).

## Exam alignment

- `content/exams.json` holds the TCS NQT and Deloitte NLA patterns (sections, counts, minutes, confidence). Sources and unverified items are in `docs/SOURCES.md`; a pattern change is a JSON edit.
- `content/meta.json` (generated by `content/make-meta.mjs`) gives every topic a depth tier (A exam-critical, B strong concepts, C interview only), target exams, frequency weight, study hours and prerequisites.
- `content/drills/*.json` are timed exam-style question banks (calc, output prediction, error finding, SQL, reading passages). `web/src/lib/drills.js` loads them in one lazy chunk.
- `web/src/lib/exams.js` maps sections to topics, picks questions (keeping passage sets together), computes readiness and builds the tier-ordered plan to the exam date. Mock and daily-mix answers are stored in `mockRuns` with per-topic `[right, total, seconds]`, so readiness syncs like other progress.
- New topics arrive as batches in `content/_incoming/`, are checked by `check.mjs`, and are merged with `content/merge-incoming.mjs`.

## Free-tier limits worth knowing

| Service | Limit | What happens |
|---|---|---|
| Judge0 CE public instance | Rate-limited, no SLA | The app shows a "busy, try in a minute" message; Python and JavaScript always run locally. |
| Piston public API | Whitelist-only since Feb 2026 | Not used. |
| LeetCode / GeeksforGeeks | No public CORS API | Counts are entered by hand on the Live page. |
| Supabase free | 500 MB DB, 2 GB egress, pauses after 7 days idle | Progress is tiny (KBs per user). A paused project resumes from the dashboard; the app keeps working offline meanwhile. |
| GitHub Pages | 1 GB site, 100 GB/month bandwidth | The build is ~15 MB. |
