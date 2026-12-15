# Test checklist

Run on a 390 px phone (Chrome device mode or a real phone) and a desktop, in light and dark themes.

## Automated

- [ ] `node content/check.mjs` → `Content OK: 192 topics, 156 problems checked.`
- [ ] `python3 content/check_problems.py` → `All reference solutions pass: 156 problems.`
- [ ] `node verify.js` passes.
- [ ] `npm --prefix web run build` succeeds.

## Study

- [ ] Learn → Placement syllabus lists 11 modules with mastery bars.
- [ ] A module page shows roadmap tiers, sections, comparison tables and further-practice links.
- [ ] A topic page shows: simple, deep dive, diagram, examples, interview questions, pitfalls, practice, flashcards, notes.
- [ ] Practice: MCQ shows correct/incorrect with explanation; short answers accept equivalent wording via "My answer means the same".
- [ ] A new best practice score raises XP once; repeating the same score does not.
- [ ] Mark complete → "Next review in 1 day". Undo complete on the same day removes the activity entry.
- [ ] Reviews page: 7-day strip, due list, Remembered advances 1→3→7→21, Forgot resets to 1 day, 4 passes → Mastered.
- [ ] No page scrolls sideways at 390 px (long code and diagrams scroll inside their block).

## Coding

- [ ] Problem list filters by difficulty, status, topic, bookmarks and search; problem of the day is stable for the day.
- [ ] Python: `input()`, `sys.stdin`, `sys.stdin.buffer` and `open(0)` all read the test input.
- [ ] `while True: pass` gives Time limit exceeded and the next run still works.
- [ ] A syntax error gives Compile / syntax error; `1/0` gives Runtime error with the traceback.
- [ ] C++, C and Java run on Judge0 CE; with the network off, a clear message suggests Python or JavaScript.
- [ ] Submit with all tests passing → Solved, XP once; resubmitting gives no extra XP.
- [ ] Code is saved per problem and language, survives reload and syncs to another device.

## Mocks

- [ ] Aptitude, technical and coding mocks start; timer counts down and auto-submits at 0.
- [ ] Negative marking on: score = right − 0.25 × wrong.
- [ ] Results show sections, accuracy, time per question, answer review and a revision plan; "Add this plan to my reviews" schedules those topics.
- [ ] Analytics shows accuracy by section and weakest topics across mocks.

## Live, leaderboard, progress

- [ ] Live: Hacker News, dev.to and Codeforces contests load; offline shows a message, not a blank page.
- [ ] Codeforces handle shows rating and solved count; a wrong handle says so.
- [ ] Leaderboard requires sign-in; nothing is shared until Join; private groups by 6-character code; Leave removes the row.
- [ ] Progress: weekly report compares with the previous week; module mastery list links to modules.
- [ ] Today: "Also today" shows due reviews, problem of the day and a catch-up plan when plan days were missed.
- [ ] "Focus 25 min" on a topic starts the timer on Today with the topic named; the finished session appears in activity.

## Edge cases

- [ ] Empty account: every page renders with helpful empty states.
- [ ] Rest day, missed days and a completed week on Today and Plan.
- [ ] Clearing localStorage restores progress from the IndexedDB backup on next load.
- [ ] Two devices signed in: a change on one appears on the other within seconds (realtime).
- [ ] Keyboard only: every section reachable from the All sections menu; Tab leaves the code editor after Escape.
- [ ] Reduced motion: animations are minimal.

# v2 roadmap

1. **More problems** — grow from 156 to 300 with company-tagged sets and C++/Java reference solutions.
2. **Self-hosted judge** — an optional free Judge0 on a spare machine for contests without the public rate limit.
3. **Weekly contests** — timed problem sets with a realtime leaderboard for friend groups.
4. **Resume builder** — export the interview-module templates to PDF.
5. **Smarter plan** — use mastery and mock mistakes to reorder the 90-day plan automatically.
6. **Voice mock interview** — browser speech recognition for HR answers with a STAR checklist.
7. **Smaller first load** — load the Supabase client after first paint to cut the initial bundle further.

## Exam tracks (TCS NQT, Deloitte NLA)

- [ ] `#/exams` lists both tracks with question counts, minutes and "no negative marking".
- [ ] `#/exams/deloitte-nla`: set a date about 9 weeks away. The plan says how many days are left, lists Tier A topics first, keeps the last 3 days free, and fits inside the window.
- [ ] Readiness stays "—" until 20 exam questions are answered; after that it shows the formula (40% coverage + 40% accuracy + 20% speed).
- [ ] Foundation mock: the section timer counts down, answering fills the palette, Mark for review adds a blue underline, and Submit section moves on and locks the section. Finish shows per-section pace against exam pace.
- [ ] Deloitte mock with "Adaptive difficulty" on: a wrong answer brings an easier question, a right answer a harder one.
- [ ] A full TCS mock reaches the Advanced coding section and opens two judge-ready problems.
- [ ] `#/daily` serves 10 quant, 10 reasoning, 5 verbal and 5 technical questions plus one coding problem; it stays the same all day; replaying adds no XP beyond the best run.
- [ ] A topic page with drills shows a "Timed drill · N" button; `#/drill/<module>:<topic>` serves 15 questions.
- [ ] Module pages show Tier A/B/C badges and filter by tier.
- [ ] Content edits: `node content/check.mjs`, `python3 content/check_problems.py`, then `node content/make-meta.mjs` when topics change.

