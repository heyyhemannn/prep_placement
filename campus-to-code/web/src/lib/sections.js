// Every section of the app.
export const sectionGroups = [
  { key: 'plan', title: 'Plan and track', items: [
    { label: 'Today', desc: 'Next lesson, quests, coach and timer', icon: 'home', href: '/' },
    { label: 'Progress', desc: 'Heatmap, streaks and badges', icon: 'bars', href: '/progress' },
    { label: 'Study plan', desc: 'The 90-day route, day by day', icon: 'map', href: '/plan' },
    { label: 'Exam tracks', desc: 'TCS NQT and Deloitte NLA readiness, plan and mocks', icon: 'target', href: '/exams' },
    { label: 'Daily mix', desc: '30 exam-style questions and 1 coding problem a day', icon: 'zap', href: '/daily' },
  ]},
  { key: 'learn', title: 'Learn', items: [
    { label: 'All subjects', desc: 'The complete placement directory', icon: 'library', href: '/learn' },
    { label: 'Reviews', desc: 'Topics due on the 1-3-7-21 day cycle', icon: 'refresh', href: '/review' },
    { label: 'Skill path', desc: 'Bite-size aptitude and English lessons', icon: 'zap', href: '/skills' },
    { label: 'Flashcards', desc: 'Flip, recall and rate today’s deck', icon: 'layers', href: '/cards' },
    { label: 'Quant methods', desc: 'Formulas, worked examples, traps', icon: 'percent', href: '/learn/quant' },
    { label: 'Core CS', desc: 'CN, OS, DBMS, OOPS, Java, Python, C', icon: 'book', href: '/learn/CN' },
    { label: 'AI & ML', desc: '24 lessons with Python experiments', icon: 'brain', href: '/learn/ml' },
    { label: 'Resource library', desc: 'Videos and reading for every topic', icon: 'play', href: '/library' },
  ]},
  { key: 'practise', title: 'Roadmaps & practice', items: [
    { label: 'Python → GenAI', desc: '13-stage roadmap with code', icon: 'mountain', href: '/roadmap/python' },
    { label: 'AI Engineer', desc: 'Evaluate, serve and ship models', icon: 'target', href: '/roadmap/engineer' },
    { label: 'Forward Deployed Eng.', desc: 'Discovery, integration, adoption', icon: 'briefcase', href: '/roadmap/fde' },
    { label: 'Problems', desc: 'Original coding problems with an auto-judge', icon: 'code', href: '/problems' },
    { label: 'Mock tests', desc: 'Timed aptitude, technical and coding mocks', icon: 'clock', href: '/mock' },
    { label: 'Timed practice', desc: 'Company-style aptitude sprints', icon: 'pad', href: '/practice' },
    { label: 'Code lab', desc: '40 DSA programs, traces and output puzzles', icon: 'pad', href: '/code' },
    { label: 'Career quests', desc: 'Role missions and credentials', icon: 'trophy', href: '/quests' },
  ]},
  { key: 'career', title: 'Career', items: [
    { label: 'Tech news', desc: '9 AM and 4 PM editions, live', icon: 'news', href: '/news' },
    { label: 'Live feeds', desc: 'Hacker News, dev.to, Codeforces contests and profile', icon: 'zap', href: '/live' },
    { label: 'Careers', desc: 'Roles, skills and projects', icon: 'briefcase', href: '/careers' },
    { label: 'Leaderboard', desc: 'Opt-in ranks and private friend groups', icon: 'trophy', href: '/leaderboard' },
    { label: 'Account', desc: 'Sign in, sync and theme', icon: 'user', href: '/account' },
  ]},
];
export const primaryNav = [
  { label: 'Today', icon: 'home', href: '/' },
  { label: 'Learn', icon: 'library', href: '/learn' },
  { label: 'Problems', icon: 'code', href: '/problems' },
  { label: 'Exams', icon: 'target', href: '/exams' },
  { label: 'Tech news', icon: 'news', href: '/news' },
];
export const tabNav = [
  { label: 'Today', icon: 'home', href: '/' },
  { label: 'Learn', icon: 'library', href: '/learn' },
  { label: 'Code', icon: 'code', href: '/problems' },
  { label: 'Exams', icon: 'target', href: '/exams' },
];
