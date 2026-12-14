// One source of truth: the React edition reads the same lessons, plan and rules as the classic edition.
export { plan, phases, strands, resources, roles } from '@shared/plan.js';
export { skillCourses, skillLessons, skillOrder, skillQuestions, skillUnlocked, skillDaily, skillXP, skillCheck, skillMaxLevel } from '@shared/skill-path.js';
export { actIndia, actAdd, actRemove, actDays, actStreaks, actDateLabel, actLevel, clockElapsed, clockLeft, clockShown, clockFinish } from '@shared/activity.js';
export { courses, dailyUnits, units, testQuestions, dailyTest } from '@shared/course.js';
// coding-guide.js appends 27 programs to labs, so load it before anything reads labs.length.
export { programGuides, runnableProgram } from '@shared/coding-guide.js';
export { labs, partsFor } from '@shared/labs.js';
export { sampleRuns } from '@shared/traces.js';
export { languageLabs } from '@shared/language-labs.js';
export { quizFor } from '@shared/practice.js';
export { questXP, careerRoutes, missionsById, freeCredentials, questScore, questNext, markQuest, resumeText, proofURL, buildBrief } from '@shared/career-quests.js';
export { industryList, homeIndustry } from '@shared/industry.js';
export { capture, combine, applyEntries } from '@shared/sync.js';
export { arithmetic, foundations, learningPath, mlVideos, quickRules, quickMap } from '@shared/depth.js';
export { tracks, roadStages, roadLabs } from '@shared/roadmap.js';
export { subjectPractice } from '@shared/study-help.js';
