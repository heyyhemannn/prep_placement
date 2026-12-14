// Every section of the app. React-built sections use app routes; the rest open the classic edition
// with the same account and progress until they are rebuilt here.
export const sectionGroups = [
  { key: 'plan', title: 'Plan and track', items: [
    { label: 'Today', desc: 'Next lesson, quests and timer', icon: 'home', href: '/' },
    { label: 'Progress', desc: 'Heatmap, streaks and achievements', icon: 'bars', href: '/progress/' },
    { label: 'Study plan', desc: 'The 90-day route, day by day', icon: 'map', href: '/plan/' },
  ]},
  { key: 'learn', title: 'Learn', items: [
    { label: 'Skill path', desc: 'Bite-size aptitude and English lessons', icon: 'zap', href: '/skills/' },
    { label: 'Flashcards', desc: 'Flip, recall and rate today’s deck', icon: 'layers', href: '/cards/' },
    { label: 'Library', desc: 'Topic-wise videos and reading', icon: 'library', href: '/library/' },
    { label: 'Study room', desc: 'Lessons, notes and recap tests', icon: 'book', href: '/classic/index.html#course', classic: true },
    { label: 'Python & AI paths', desc: 'Guided Python and GenAI labs', icon: 'mountain', href: '/classic/index.html#paths', classic: true },
    { label: 'Quant workshop', desc: 'Worked methods for aptitude', icon: 'percent', href: '/classic/index.html#math', classic: true },
    { label: 'AI & ML', desc: 'Core ideas for AI and ML roles', icon: 'brain', href: '/classic/index.html#ai', classic: true },
  ]},
  { key: 'practise', title: 'Practise', items: [
    { label: 'Practice', desc: 'Timed aptitude and reasoning drills', icon: 'pad', href: '/classic/index.html#practice', classic: true },
    { label: 'Code lab', desc: 'Write, run and test solutions', icon: 'code', href: '/classic/index.html#coding', classic: true },
    { label: 'Career quests', desc: 'Role missions and free credentials', icon: 'trophy', href: '/classic/index.html#quests', classic: true },
  ]},
  { key: 'career', title: 'Career', items: [
    { label: 'Tech news', desc: 'Live placement and tech news', icon: 'news', href: '/news/' },
    { label: 'Careers', desc: 'Roles, companies and applications', icon: 'briefcase', href: '/classic/index.html#careers', classic: true },
  ]},
];
export const primaryNav = [
  { label: 'Today', icon: 'home', href: '/' },
  { label: 'Skill path', icon: 'zap', href: '/skills/' },
  { label: 'Flashcards', icon: 'layers', href: '/cards/' },
  { label: 'Study plan', icon: 'map', href: '/plan/' },
  { label: 'Tech news', icon: 'news', href: '/news/' },
];
export const tabNav = [
  { label: 'Today', icon: 'home', href: '/' },
  { label: 'Skills', icon: 'zap', href: '/skills/' },
  { label: 'Cards', icon: 'layers', href: '/cards/' },
  { label: 'Progress', icon: 'bars', href: '/progress/' },
];
