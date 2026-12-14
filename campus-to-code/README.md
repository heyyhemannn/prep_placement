# Campus to Code

A 90-day study studio for final-year placement and AI engineering preparation, from 15 December 2026 to 14 March 2027.

## Open the app

- **Direct-open desktop edition.** Open [Open study app.html](./Open%20study%20app.html) in Chrome or Safari. The direct-open file includes the audio and can be copied on its own. Lessons, quizzes and recordings work without internet. If a browser blocks file-based progress storage, use the web edition.
- **Web edition.** From this folder, run `python3 -m http.server 4173 --bind 127.0.0.1` and open [the study app](http://127.0.0.1:4173). No packages or API keys are required.
- **Installable phone edition.** Serve the web files at the same HTTPS location. Open that address on the phone and use the browser’s Install app or Add to Home Screen option. Open once online and let the service worker finish caching the lessons and audio. External videos always require a connection. Progress stays in each browser. The direct-open and web editions have independent progress.

## How to study

Start with Today. During the internship, use 12 minutes for Python or CS, 10 for aptitude, five for English and three for flashcards. On MUN dates and review days during the fest, use the 10-minute option. SSG AER is a rest day. After the internship, the usual session is 65 minutes. The extra checkpoints and full mock rehearsals can take longer than the regular session.

Use the first week to build accuracy before setting a speed target. Write down whether a miss came from a concept gap, a misread or arithmetic. Turn it into a flashcard or try a fresh example the following day. There are four scheduled cards on regular days and two on light days. Ratings schedule future reviews. The app records the best sprint and quest scores locally.

The two timed mini-drills use original questions. For a full mock, bring a separate coding and verbal question bank, then use your drive invitation to verify section rules. Use the role cards to decide which work sample to finish first.

## Source and audio details

Both syllabus uploads inform the curriculum. TCS timing comes from its [earlier All India hiring notice](https://www.tcs.com/careers/india/tcs-all-india-nqt-hiring). The Deloitte figures from the pasted syllabus are a study estimate. Check the current invitation and [Deloitte USI careers](https://www.deloitte.com/ui/en/careers/careers.html).

The in-app resources list links direct videos and readings where available. Each topic has direct YouTube links. Video titles and availability were checked through YouTube metadata. Language and depth vary by creator. English lesson narration and Telugu aptitude/reasoning summaries are synthesized recordings. Telugu technical and English-study videos are linked from the library.

## Update or verify

Run `node verify.js` to verify the calendar, content, practice data and install assets. Run `node build-portable.js` after changing the site to regenerate the direct-open edition. Bump the cache version in `sw.js` after changing offline assets.


## Progress and practice

Use Progress to navigate the 90-day calendar. Weeks begin on the plan start date and months use calendar boundaries. Select the checkboxes to record each milestone and use Mark complete to log a session. Task checks, studied topics, lab completions and practice scores are tracked separately. Previous versions stored best scores only. Detailed accuracy starts with rounds completed in this version.

In Code lab, type two missing expressions per problem. The checker compares text with the supplied solution. Use the linked Programiz editor for Python execution. The AI & ML section adds a ten-stage project path.

The tech briefing reads up to 12 recent stories from Hacker News via Algolia, with a 48-hour window and an hourly refresh while visible. Topic counts use headline keywords. Offline, the last successful result is retained. Opening an external resource or refreshing headlines needs internet.

## Supabase sync

Use a dedicated Supabase project. Run supabase.sql once in the SQL Editor to create the per-user progress table, row policies and Realtime publication. Enable email/password authentication. Under Cloud sync enter the project URL and the sb_publishable_ key from the project Connect dialog. Create a study account, confirm email if required, then sign in on each device using the same account. Keep secret keys out of this app.

First login combines existing device progress with the account. Each field uses the latest edit time, with the highest score retained per quiz. Sync includes notes, code drafts, milestones, completed focus sessions, review schedules and mistakes. The running timer and news cache stay local. Signing out keeps the device copy and binds this browser profile to the same study account. Use a separate browser profile on shared devices.

The daily Codex reminder runs independently of the study account. It uses the plan calendar and cannot read private cloud progress.

The bundled Supabase browser SDK works without installing Node dependencies. To rebuild it use Node 22 or later, npm ci and npm run bundle, then node build-portable.js.

## Expedition dashboard

The weekly path opens each day's quests. Expand a quest to see the task and open its lesson. Check off individual tasks as you work. Finish session records your day independently of those checks. The Progress page shows achievement criteria and your level. Each level takes 200 XP. The score includes 40 XP per completed study day, 25 per guided lab passed and 10 for each point in your saved quiz bests. Replaying the same result preserves the score.

Original illustrated landscape generated with OpenAI image generation. The offline app includes Space Grotesk and Lucide artwork under the included licenses.
