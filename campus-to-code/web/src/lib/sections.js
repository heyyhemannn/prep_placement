// Every section of the app. Three hands-on tools (timed drills, code lab, career quests) still open
// the classic edition with the same account and progress.
export const sectionGroups = [
  { key: 'plan', title: 'Plan and track', items: [
    { label: 'Today', desc: 'Next lesson, quests, coach and timer', icon: 'home', href: '/' },
    { label: 'Progress', desc: 'Heatmap, streaks and badges', icon: 'bars', href: '/progress' },
    { label: 'Study plan', desc: 'The 90-day route, day by day', icon: 'map', href: '/plan' },
  ]},
  { key: 'learn', title: 'Learn', items: [
    { label: 'All subjects', desc: 'The complete placement directory', icon: 'library', href: '/learn' },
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
    { label: 'Timed practice', desc: 'Company-style aptitude sprints', icon: 'pad', href: 'classic/index.html#practice', classic: true },
    { label: 'Code lab', desc: 'Write, run and test solutions', icon: 'code', href: 'classic/index.html#coding', classic: true },
    { label: 'Career quests', desc: 'Role missions and credentials', icon: 'trophy', href: 'classic/index.html#quests', classic: true },
  ]},
  { key: 'career', title: 'Career', items: [
    { label: 'Tech news', desc: '9 AM and 4 PM editions, live', icon: 'news', href: '/news' },
    { label: 'Careers', desc: 'Roles, skills and projects', icon: 'briefcase', href: '/careers' },
    { label: 'Account', desc: 'Sign in, sync and theme', icon: 'user', href: '/account' },
  ]},
];
export const primaryNav = [
  { label: 'Today', icon: 'home', href: '/' },
  { label: 'Learn', icon: 'library', href: '/learn' },
  { label: 'Skill path', icon: 'zap', href: '/skills' },
  { label: 'Flashcards', icon: 'layers', href: '/cards' },
  { label: 'Tech news', icon: 'news', href: '/news' },
];
export const tabNav = [
  { label: 'Today', icon: 'home', href: '/' },
  { label: 'Learn', icon: 'library', href: '/learn' },
  { label: 'Skills', icon: 'zap', href: '/skills' },
  { label: 'Cards', icon: 'layers', href: '/cards' },
];
