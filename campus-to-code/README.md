# Campus to Code

A 90-day study studio for final-year placement and AI engineering preparation, from 15 December 2026 to 14 March 2027.

## Open the app

- **Direct-open desktop edition.** Open [Open study app.html](./Open%20study%20app.html) in Chrome or Safari. The direct-open file includes the audio and can be copied on its own. Lessons, quizzes and recordings work without internet. If a browser blocks file-based progress storage, use the web edition.
- **Web edition.** From this folder, run `python3 -m http.server 4173 --bind 127.0.0.1` and open [the study app](http://127.0.0.1:4173). No packages or API keys are required.
- **Installable phone edition.** Serve the web files at the same HTTPS location. Open that address on the phone and use the browser’s Install app or Add to Home Screen option. Open once online and let the service worker finish caching the lessons and audio. External videos always require a connection. Progress stays in each browser until you enable account sync. The direct-open and web editions have independent progress.

## How to study

Start with Today. During the internship, use 12 minutes for Python or CS, 10 for aptitude, five for English and three for flashcards. On MUN dates and review days during the fest, use the 10-minute option. SSG AER is a rest day. After the internship, the usual session is 65 minutes. The extra checkpoints and full mock rehearsals can take longer than the regular session.

Use the first week to build accuracy before setting a speed target. Write down whether a miss came from a concept gap, a misread or arithmetic. Turn it into a flashcard or try a fresh example the following day. There are eight scheduled cards on regular days and two on light days. Ratings schedule future reviews. The app records the best sprint and quest scores locally.

The two timed mini-drills use original questions. For a full mock, bring a separate coding and verbal question bank, then use your drive invitation to verify section rules. Use the role cards to decide which work sample to finish first.

## Source and audio details

Both syllabus uploads inform the curriculum. TCS timing comes from its [earlier All India hiring notice](https://www.tcs.com/careers/india/tcs-all-india-nqt-hiring). The Deloitte figures from the pasted syllabus are a study estimate. Check the current invitation and [Deloitte USI careers](https://www.deloitte.com/ui/en/careers/careers.html).

The in-app resources list links direct videos and readings where available. Each topic has direct YouTube links. Video titles and availability were checked through YouTube metadata. Language and depth vary by creator. English lesson narration and Telugu aptitude/reasoning summaries are synthesized recordings. Telugu technical and English-study videos are linked from the library.

## Update or verify

Run `node verify.js` to verify the calendar, content, practice data and install assets. Run `node build-portable.js` after changing the site to regenerate the direct-open edition. Bump the cache version in `sw.js` after changing offline assets.


## Progress and practice

Use Progress to navigate the 90-day calendar. Weeks begin on the plan start date and months use calendar boundaries. Select the checkboxes to record each milestone and use Mark complete to log a session. Task checks, studied topics, lab completions and practice scores are tracked separately. Previous versions stored best scores only. Detailed accuracy starts with rounds completed in this version.

In Code lab, type two missing expressions per problem. The checker compares text with the supplied solution. Use the linked Programiz editor for Python execution. The AI & ML section adds a ten-stage project path.

The briefing checks nine feeds through Supabase every 15 minutes, including 09:00 and 16:15 IST. The app subscribes to Realtime and rechecks after reconnecting. Homepage picks are limited to the last 48 hours. The full briefing uses a rolling seven-day window from up to 160 locally retained stories. Publication delays, feed failures and automatic relevance filters can leave gaps. Manual Refresh reads the latest database edition. Bookmarks are independent of the rolling window. The 2026 Fortune 500 watchlist covers selected companies and their products. Company posts are labeled separately from reporting. X and Reddit links open searches.

## Supabase sync

This copy is configured for the prep_placement Supabase project. Its progress table and Realtime publication are active. For a different project run supabase.sql once and set its URL and public key in Cloud sync → Project settings before first sign-in. Create a study account, confirm email if required, then sign in on each device using the same account. Keep secret keys out of this app.

First login combines existing device progress with the account. Each field uses the latest edit time, with the highest score retained per quiz. Sync includes notes, code drafts, milestones, completed focus sessions, review schedules and mistakes. The news cache stays local. AI keys stay in each browser. Signing out keeps the device copy and binds this browser profile to the same study account. Use a separate browser profile on shared devices.

The daily Codex reminder runs independently of the study account. It uses the plan calendar and cannot read private cloud progress.

The bundled Supabase browser SDK works without installing Node dependencies. To rebuild it use Node 22 or later, npm ci and npm run bundle, then node build-portable.js.

## Expedition dashboard

The weekly path opens each day's quests. Expand a quest to see the task and open its lesson. Check off individual tasks as you work. Finish session records your day independently of those checks. The Progress page shows achievement criteria and your level. Each level takes 200 XP. The score includes 40 XP per completed study day, 25 per guided lab passed and 10 for each point in your saved quiz bests. Replaying the same result preserves the score.

Original illustrated landscape generated with OpenAI image generation. The offline app includes Space Grotesk and Lucide artwork under the included licenses.


## Study room

Today opens short lessons for the selected date and a daily assessment. A regular study day has four new review prompts plus the original library cards. Event reviews have two. Rest days carry no new assignments. The daily menu rotates through all 106 Study room topics. Use the search for individual concepts, or select a subject for the full timed assessment. Missed questions return to the review queue. Marking a lesson studied and passing an assessment are separate actions.

The Study room uses device text-to-speech. The original Library contains the recorded audio. Video links require internet. On reconnect the app requests the latest edition. The 7 PM India time reminder runs on the original Codex device.

## Additional workshops

Quant workshop covers 27 methods with worked examples and self-checks. AI & ML covers 24 lessons followed by ten projects. Study room includes seven introductory experiments and topic-specific error checks. Use Cloud sync to sign into the study app separately from the Supabase admin dashboard. The 40 guided Python exercises check expressions against reference solutions. The live search examples list checks GitHub on opening Code lab when its last result is over an hour old. The list can be rate limited.

Study references include [Computer History Museum](https://www.computerhistory.org/timeline/software-languages/), [IBM on relational databases](https://www.ibm.com/think/topics/relational-databases), [Java](https://dev.java/learn/language-basics/), [Google ML exercises](https://developers.google.com/machine-learning/crash-course/exercises) and [PrepInsta practice](https://prepinsta.com/tcs-nqt/placement-papers/coding-questions/). Priorities indicate a suggested learning sequence. No 2027 question frequency is promised.

## Python and engineering paths

Open Python & AI paths in the sidebar. The shared foundation has 13 stages with five lessons and a retryable checkpoint each. AI Engineer and Forward Deployed Engineer add three stages apiece. Choose either specialization after the shared path. These self-paced tracks can extend beyond the placement calendar. Completing lessons, passing checkpoints and doing real project work are separate activities. The dashboard counts lessons and cleared stages. Study flags and per-lesson notes use the existing progress sync fields.

Each stage links its source and related library videos. A stage is cleared after all five lessons are marked studied and the checkpoint is passed. The path resumes at the first unfinished stage. Use Find any lesson or the Python lab list for direct navigation. Use the device voice for explanations. Videos and external readings require a connection.

Run scripts locally with Python 3.10 or later. Create an isolated environment with python3 -m venv .venv and activate it with source .venv/bin/activate on macOS. Run python -m pip install scikit-learn for pipeline.py. The other scripts have standard-library test modes. Keep evidence.py beside assistant.py. Run python assistant.py to test simulated responses. For optional live generation, install Ollama, start the local service, pull qwen2.5:0.5b and run python assistant.py --live. Check drafts manually. No personal data is needed. See [Ollama chat documentation](https://docs.ollama.com/api/chat).

The examples use small synthetic samples for learning. Do not treat toy accuracy as evidence of generalization or simulated adoption as customer impact. Example job descriptions can change or expire.

Run node build-portable.js after editing roadmap.js or other modules to update both study.bundle.js and the standalone HTML. Run node verify.js. Increment the worker cache version after any offline asset update.

## Aptitude quick revision

Open Quant workshop and expand Quick revision to search 68 quantitative and reasoning methods. Each workshop exercise has a topic, a shortcut, an accessible formula and a worked answer. The daily quiz, bonus questions, assessment recaps, reasoning questions and company-style practice show the topic before the question. Use Show formula and shortcut to see a hint. The assessment timer continues while a hint is open. Methods appear again after answering. New mistakes retain their topic for review.


## Placement coach

On Today, choose your available time or flag a blocker. New missed quiz questions get a retry queue. A correct answer schedules next-day recall. Correct answers on two different India dates count as mastery. Progress displays seven days of completed quiz results and finished focus timers. Device-only mode saves locally. Sign into the same private study account via Cloud sync for realtime device sync. In-app coaching uses local rules. The 7 pm chat follow-up uses only information shared in chat and the study plan.

## Coding practice and study help

Open Code lab and expand Browse 40 programs. Begin with number problems, then work through the seven groups. Each problem has an original prompt, algorithm, pseudocode, two expression checks, an explanation per line, a replay with local variable values, complexity analysis, runnable assertions and personal notes. Replay uses recorded execution of the supplied Python solution. The expression checker compares answer text and cannot execute or grade arbitrary programs.

The topic mix draws on [HackerRank Interview Preparation Kit](https://www.hackerrank.com/interview/interview-preparation-kit), [LeetCode 75](https://leetcode.com/studyplan/leetcode-75/) and [PrepInsta TCS NQT examples](https://prepinsta.com/tcs-nqt/placement-papers/coding-questions/). These are study priorities. Actual employer questions vary.

Study room includes 30 predict-the-output programs across Python, Java and C. Look for Common difficulty, Coach’s suggestion and My notes in lessons. The examples and difficulty prompts are editorial guidance, independent of other users’ private results.

After changing a reference program run python3 build-traces.py to run the assertions and regenerate traces.js. Then run node build-portable.js and node verify.js. The trace builder executes trusted project source only.

## Career quests

Open Career quests, select a target role and pick a scenario. Each of the 12 missions has three decisions, targeted study links, a three-step build and an interview follow-up. The suggested order and three credential picks change with your role. First solves earn 10 XP per check. Missed checks return immediately. Successful scheduled recalls come back after one, three and then seven days in India time. Replaying early does not advance the schedule. The optional Today prompt is hidden on short days and rest days.

Free credentials links to provider instructions and terms. Course certificates, skills assessments, language results and digital badges have different meanings. Choose one that supports a job description. Confirm current rules, deadlines and free options with each provider. Course enrolment and assessment take place outside the app. Keep solutions to graded tasks private where required.

Start tracking logs intent only. After the provider issues an award, enter its public HTTPS proof link and optionally its issue month. My résumé exports only recorded awards with public-format links. It does not verify ownership or contact the issuer. Undo earned clears a saved link and returns it to In progress. Do not include private tokens or confidential project data. The same local storage and optional Supabase sync as other study progress apply. Practice works offline, provider sites need internet.

Content and tests are in career-quests.js and verify.js. Keep mission IDs and check order stable across releases because saved attempts use those keys.

Use the button under the interview question to download a Markdown project brief with your checklist and working notes. The blank evidence prompts are for your own results. Review any private notes before sharing.

## Skill path

Open **Skill path** in the sidebar for Duolingo-style lessons in quantitative aptitude (17 lessons), logical reasoning (10) and English (11). Each lesson has up to eight questions. Check an answer to see a feedback sheet with the step-by-step reason, a suggestion, a fresh worked example and the rule. A missed question returns once at the end of the lesson. English includes tap-the-tiles sentence building and para jumbles. Quant and reasoning questions are generated from the date, so the numbers change every day. Lessons unlock in order. Each lesson has three levels worth 10 XP each, and the daily challenge (10 mixed questions) adds 10 XP once per day. Replays add no XP. First-try accuracy is recorded separately from levels.

## Flashcards, activity heatmap and study timer

Flashcards are 3D flip cards. Tap or press Space to flip, then swipe right or press → if you knew it, or swipe left / press ← to see it again tomorrow. Reduced-motion settings turn off the animation.

Progress opens with a year-long activity heatmap. Hover, tap or use the arrow keys on a day to see what you studied: flashcards, skill lessons, quizzes, focus timers, studied lessons, labs and finished sessions. The study timer below it has stopwatch, 25, 50 and custom-minute modes. A completed countdown, or a stopwatch you stop and save, counts as focus minutes.

## Same progress on phone and web

Sign in with the same account under Cloud sync on every device. Progress, heatmap activity, skill levels and the running timer then sync through Supabase Realtime, usually within a few seconds. A timer started on the computer keeps running on the phone. Offline edits merge when the device reconnects. To use the phone edition, host the web files over HTTPS, for example on GitHub Pages, Netlify or Cloudflare Pages, and install it from the phone browser.

## AI tutor (optional)

Select **AI · API** in the sidebar to choose providers. They are tried top to bottom, and if all fail, lessons keep their built-in explanations. Keys are stored only in that browser and are never synced.

- **Ollama (free, private, computer only).** Install Ollama from ollama.com, run `ollama pull qwen2.5:3b` and keep the Ollama app running. The web edition at http://127.0.0.1 works with Ollama's default settings. For the direct-open file or a hosted HTTPS site, allow the origin with `launchctl setenv OLLAMA_ORIGINS "*"` and restart Ollama. A phone cannot reach Ollama on your computer.
- **OpenAI-compatible API (phone and web).** Choose a preset such as Groq, Google Gemini, OpenRouter or OpenAI, and paste that service's API key.
- **Anthropic Claude (phone and web).** Paste an Anthropic API key.

Use Test next to each provider to check it.
