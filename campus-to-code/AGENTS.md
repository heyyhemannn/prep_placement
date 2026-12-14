# Campus to Code design brief

The app is a personal 90-day placement expedition. The first screen should show today's goal, the session duration and one obvious way to begin. Keep the study material readable offline.

## Generate

Use the Paper & brick theme at the end of styles.css: warm paper surfaces (--paper #F6F1E7, --white, --line), navy --ink #1B2A41 for text and the top bar, --muted for secondary copy, brick --accent #B23A17 for actions and mustard --sun #E9B949 / --gold #7A5400 for earned rewards. Navigation is a top bar with an All sections menu on wide screens and a bottom tab bar with a More sheet on phones; there is no sidebar. Keep every section listed in the All sections menu. Use Space Grotesk with system fallbacks. Follow a 4 px spacing grid with 12 px control corners and 18 px panels. Use 20 px Lucide icons with accessible control names. Reserve the landscape for the daily objective.

## Critique

Check a 390 px phone and a desktop. Test long titles, a rest day, missed practice, a completed week and an empty account. Keep every section reachable by keyboard. Avoid fake scores, arbitrary badges and duplicate headings. Session completion, topic study and quiz accuracy have distinct meanings.

## Polish and verify

Respect reduced motion. Keep rewards idempotent when replaying a lab or undoing a day. Use the same progress records for both formats. After asset changes update the service worker version and offline file list. Rebuild the standalone file with node build-portable.js, run node verify.js and check the two editions.

## React edition (web/)

The React + Vite edition in web/ uses its own Ink & teal theme in web/src/styles.css: deep ink surfaces, teal (--accent) for actions, amber (--sun) for earned rewards, ochre instead of red for mistakes. Do not use red there. It reads lessons from the shared modules one folder up and stores progress in the same records, so both editions stay in sync. Run `npm --prefix web run build` before committing; GitHub Actions deploys web/dist to GitHub Pages on every push to main.
