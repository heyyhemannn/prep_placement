# Exam pattern sources

Backs every number and rule in `content/exams.json`. Checked on 2026-12-15.

Status key:
- **Verified (official)**: stated on an official TCS or Deloitte page that was read directly.
- **Corroborated**: two or more independent prep sources agree, but no official page states it.
- **Unverified**: one source only, or sources conflict.

Neither company publishes a full section-by-section sheet. TCS iON describes the content and rules but not counts or timers. Deloitte publishes nothing public about NLA section counts. Most numbers below therefore come from prep sites.

## Sources consulted

| Key | Source | URL | Date |
|---|---|---|---|
| ION | TCS iON, National Qualifier Test hub | https://www.tcsion.com/hub/national-qualifier-test/ | undated (live page) |
| TCS-C | tcs.com campus hiring page (seen only as a search excerpt; direct fetch returned 403) | https://www.tcs.com/careers/india/tcs-campus-hiring-dummy-suraj | undated |
| FP | FACE Prep, TCS NQT Exam Pattern 2026 | https://faceprep.in/article/tcs-exam-pattern/ | May 2026 |
| PI-T | PrepInsta, TCS NQT Detailed Syllabus 2026 | https://prepinsta.com/tcs-nqt/syllabus/ | about July 2026 |
| PP-T | PlacementPreparation.io, TCS NQT Syllabus & Test Pattern 2026 | https://www.placementpreparation.io/tcs-nqt/syllabus-and-test-pattern/ | undated ("2026 Updated") |
| GUVI-T | GUVI, TCS NQT Exam Pattern | https://www.guvi.in/blog/tcs-nqt-exam-pattern/ | 13 Jul 2026 |
| GL | Great Learning, TCS NQT 2026 Preparation Guide | https://www.mygreatlearning.com/blog/tcs-nqt-preparation-guide-2026/ | 10 Sep 2026 |
| UN | Unstop, TCS NQT Hiring Process | https://unstop.com/blog/tcs-nqt-hiring-process | updated 3 Dec 2026 |
| GFG | GeeksforGeeks, TCS NQT Exam Pattern, Syllabus & Preparation Guide | https://www.geeksforgeeks.org/?p=725116 | undated (titled 2024) |
| NL | New Leaf, TCS NQT 2026 Test Pattern | https://www.newleafins.org/placement-prep/tcs-nqt/pattern | undated (2026 cycle) |
| PI-D | PrepInsta, Deloitte NLA Syllabus | https://prepinsta.com/deloitte-nla/syllabus/ | 17 Feb 2026 |
| PI-D2 | PrepInsta, Deloitte Syllabus 2026 | https://prepinsta.com/deloitte-syllabus/ | 23 Feb 2026 |
| PP-D | PlacementPreparation.io, Deloitte Syllabus & Test Pattern | https://www.placementpreparation.io/deloitte/syllabus-and-test-pattern/ | undated ("2026 Updated") |
| GUVI-D | GUVI, Deloitte NLA Guide | https://www.guvi.in/blog/deloitte-nla-guide/ | 30 Sep 2026 |
| V2V | V2V Education blog, Deloitte NLA 2026 | https://v2veducation.blogspot.com/2026/01/deloitte-nla-2026.html | 16 Jan 2026 |
| PA | PapersAdda, Deloitte NLA fresher assessment process 2026 | https://papersadda.com/article/deloitte-nla-fresher-assessment-process-2026/ | 12 Jun 2026 |

Deloitte's own NLA portal (deloitteconsultingnla.hirepro.in) did not resolve, and the USI job posting for the NLA analyst trainee role returned 404. The `officialUrl` for Deloitte is the USI careers portal home, where current postings appear.

## TCS NQT

| Fact in exams.json | Sources | Status |
|---|---|---|
| No negative marking | ION (states it outright); also FP, PI-T, PP-T, UN, GFG, NL | Verified (official) |
| English-only test | ION, UN | Verified (official) |
| Verbal covers grammar, usage and reading comprehension; reasoning and numerical topic areas | ION | Verified (official) |
| Single integrated test; score decides Ninja, Digital or Prime interviews | TCS-C (search excerpt), GUVI-T, UN, GL | Corroborated (official page seen only as excerpt) |
| Advanced is required for Digital or Prime; everyone is encouraged to attempt it | TCS-C (search excerpt), GUVI-T, GL, UN, PI-T | Corroborated (official page seen only as excerpt) |
| Foundation alone leads to Ninja | GUVI-T, UN, NL (inferred from the rule above) | Corroborated |
| Total 190 minutes: Foundation 75, Advanced 115 | FP, GUVI-T, GL, UN, GFG, PP-T, NL | Corroborated |
| Verbal: 25 questions | FP, PI-T, PP-T, GFG | Corroborated (see Disagreements) |
| Verbal: 25 minutes | FP, GUVI-T, GL, UN | Corroborated (PI-T says 26) |
| Reasoning: 20 questions, 25 minutes | FP, PI-T, PP-T, GFG; minutes also GUVI-T, GL, UN | Corroborated |
| Numerical: 20 questions, 25 minutes | FP, PI-T, PP-T, GFG; minutes also GUVI-T, GL, UN | Corroborated |
| Advanced quant + reasoning share one 25-minute timer | FP, PI-T, PP-T, GUVI-T, GL, UN, GFG | Corroborated |
| Advanced quant + reasoning: about 15 questions | GFG (15), FP and PP-T (10 + 5), PI-T (14-16) | Corroborated as about 15 |
| Advanced coding: 90 minutes | FP, PI-T, PP-T, GUVI-T, GL, UN, GFG | Corroborated |
| Advanced coding: 2 problems | PI-T, GFG (FP and PP-T say 3; NL says 2-3) | Unverified (conflicting) |
| Non-adaptive | PI-T, GFG | Corroborated |
| Sections locked: own timer, no going back | PI-T, GFG, NL | Corroborated (not stated officially) |
| Languages C, C++, Java, Python | FP, PP-T, NL, PI-T all include these four | Corroborated (C# in FP and PP-T; Perl in PI-T) |
| No separate email-writing section | ION's verbal description has no email task; FP says it was dropped in 2018 | Unverified (PI-T still lists one email question) |
| Topic `areas` lists | ION headings, expanded from PI-T, FP and GFG syllabus pages | Editorial summary |

## Deloitte NLA

| Fact in exams.json | Sources | Status |
|---|---|---|
| Screens freshers for Analyst / Associate Analyst roles at Deloitte US-India; interviews follow | PA, GFG candidate accounts (NLA 3.0 Associate Analyst), search excerpt of the Consulting NLA FAQ | Corroborated |
| Total 67 questions (65 MCQ + 2 coding) in 90 minutes | PI-D, PI-D2, PP-D, GUVI-D, V2V | Corroborated |
| No negative marking | PI-D, PI-D2, PP-D, V2V | Corroborated (PA: no universal official rule published) |
| Not adaptive | PI-D and PI-D2 say "Adaptive" in one table and "Non-Adaptive" in another; no other source mentions it | Unverified (conflicting) |
| Sections locked: no return to an earlier section | PP-D, V2V, PI-D2 | Unverified (PI-D says you can return) |
| English: 13 questions (10 MCQ + 3 fill-in-the-blanks) | PI-D, PI-D2, PP-D, GUVI-D, V2V | Corroborated |
| English: 10 minutes | PP-D | Unverified (single source) |
| Quant + logical: 22 questions (10 + 12) | PI-D, PI-D2, PP-D, GUVI-D, V2V | Corroborated |
| Quant + logical: one shared 25-minute timer | PP-D | Unverified (single source) |
| Technical MCQ: 30 questions | PI-D, PI-D2, PP-D, GUVI-D, V2V | Corroborated |
| Technical MCQ: 25 minutes | PP-D | Unverified (single source) |
| Technical styles: theory, output prediction, error finding, complexity, SQL/query analysis | V2V; error finding also in a PI-D candidate account; SQL as a topic in GUVI-D | Unverified (styles listed by one source) |
| Technical topics: OOP, DBMS/SQL, OS, networks, security, cloud, testing | PI-D, PI-D2, PP-D, GUVI-D, V2V | Corroborated |
| Coding: 2 problems (one easier coding nugget, one harder live programming question) | PI-D, PP-D, GUVI-D, V2V | Corroborated |
| Coding: 30 minutes | PP-D (PI-D2 suggests about 35) | Unverified (single source) |
| Languages C, C++, Java, Python | PP-D, V2V, PI-D | Corroborated (PI-D2 lists only C, C++, Java; C# in PI-D and V2V) |

## Disagreements

- **TCS Verbal question count.** You were told 26. Current 2026 pages (FACE Prep, PrepInsta, PlacementPreparation, GeeksforGeeks) give 25. The 26 comes from an older PrepInsta page, and FACE Prep's verbal-practice page says 24. **Chose 25.**
- **TCS coding problems.** 2 (PrepInsta, GeeksforGeeks) versus 3 (FACE Prep, PlacementPreparation). The "83 questions" total you were told only works with 3 problems (65 + 15 + 3); with 2 it is 82. **Chose 2** (the safer target for a 90-minute plan), with low confidence.
- **TCS total.** You were told about 190 minutes and about 83 questions. 190 is well corroborated. The question total is 82 or 83, depending on the coding count above.
- **TCS email writing.** You were told it was removed. TCS iON's official verbal description has no email task, and FACE Prep says it was dropped in 2018. PrepInsta contradicts itself: one part lists one email question, another part says there is none. **Treated as absent.**
- **TCS coding languages.** Every source includes C, C++, Java and Python. Some add C# or Perl. **Listed the common four.**
- **TCS Advanced is "mandatory".** TCS's wording says it is required only for Digital or Prime offers. New Leaf calls it optional. These agree in substance.
- **Deloitte adaptivity.** You were told the test is adaptive. The only source for that is PrepInsta, which also says "Non-Adaptive" on the same pages. **Set `adaptive: false`** and marked it unverified.
- **Deloitte section split.** You were told quant and logical form one block of about 22. That matches the counts. Only one source (PlacementPreparation) gives per-section minutes (10 / 25 / 25 / 30). **Used those minutes** because they add up to the corroborated 90, but marked them as single-source.
- **Deloitte back-navigation.** Three sources say you cannot return to an earlier section. PrepInsta's NLA page says you can. **Chose locked.**
- **Different Deloitte tests.** FACE Prep's 75-question, 95-minute Deloitte pattern describes a separate CoCubes campus aptitude test, not the NLA. PapersAdda's 40-60 question estimate is its own guess. **Neither was used.**

## Depth tiers and frequency weights

The topic depth tiers and the high, medium and low frequency weights in the app are editorial estimates. They are based on the section sizes and topic lists reported above and on candidate experience posts. They are not official data from TCS or Deloitte, and they should be revisited when a new hiring cycle's pattern is published.
