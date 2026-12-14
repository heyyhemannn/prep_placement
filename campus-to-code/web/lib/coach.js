// Personal follow-ups, worked out from real progress: no invented scores or prizes.
import { plan, skillLessons, strands, courses, actDays, actIndia, actStreaks } from './shared';
import { todayIndex, stamp } from './dates';

export const goalOptions = [
  { minutes: 10, label: 'Casual', note: '10 min a day' },
  { minutes: 20, label: 'Regular', note: '20 min a day' },
  { minutes: 30, label: 'Serious', note: '30 min a day' },
  { minutes: 50, label: 'Intense', note: '50 min a day' },
];
// The profile is kept in live.profile so it syncs to every signed-in device.
export const profileOf = (state) => state?.live?.profile || null;

export const istHour = () => Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Kolkata' }).format(new Date()));
export const greeting = (h = istHour()) => (h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening');

// Minutes counted toward the daily goal: focus-timer minutes plus about 5 minutes per lesson and 1 per card.
export function goalProgress(state) {
  const day = actDays(state)[actIndia(Date.now())];
  const items = day?.items || [];
  const lessons = items.filter((x) => x.k === 'skill' || x.k === 'daily').length;
  const cards = items.filter((x) => x.k === 'card').length;
  const quizzes = items.filter((x) => x.k === 'quiz').length;
  const minutes = (day?.minutes || 0) + lessons * 5 + cards + quizzes * 8;
  const goal = profileOf(state)?.goal || 20;
  return { minutes, goal, lessons, cards, met: minutes >= goal, pct: Math.min(1, minutes / goal) };
}

export function dueCards(state) {
  return Object.entries(state.review || {}).filter(([id, r]) => {
    const [track, i] = id.split('-');
    return r?.due <= stamp() && (strands[track]?.items[i] || courses[track]?.[i]);
  }).length;
}

/** Ordered messages for the coach card and reminders. Each: {id, tone, title, body, href, cta}. */
export function coachMessages(state, h = istHour()) {
  const name = profileOf(state)?.name?.trim().split(/\s+/)[0];
  const you = name ? name + ', ' : '';
  const today = actIndia(Date.now());
  const days = actDays(state);
  const { current } = actStreaks(days, today);
  const activeToday = Boolean(days[today]?.items.length);
  const i = todayIndex();
  const d = plan[i];
  const goal = goalProgress(state);
  const out = [];

  // Comeback: the last activity was two or more days ago.
  const last = Object.keys(days).filter((k) => days[k].items.length).sort().pop();
  const gap = last ? Math.round((Date.parse(today) - Date.parse(last)) / 86400000) : null;
  if (!activeToday && gap != null && gap >= 2) out.push({ id: 'comeback', tone: 'accent', title: you + 'welcome back', body: 'It has been ' + gap + ' days. Restart small: one five-minute lesson rebuilds the habit faster than a long catch-up.', href: '/skills/', cta: 'Start a short lesson' });
  if (!activeToday && current > 0 && h >= 18) out.push({ id: 'streak', tone: 'bad', title: 'Your ' + current + '-day streak ends at midnight', body: 'Any lesson, card review or focus session today keeps it going.', href: '/skills/', cta: 'Keep the streak' });
  if (d.mode === 'rest') out.push({ id: 'rest', tone: 'good', title: 'Rest day', body: 'Today is planned rest. A few flashcards are optional; recovering is part of the plan.', href: '/cards/', cta: 'Optional review' });
  if (goal.met) out.push({ id: 'goal', tone: 'good', title: 'Daily goal reached', body: you + 'you put in about ' + goal.minutes + ' of ' + goal.goal + ' minutes today. Anything more is a bonus.', href: '/progress/', cta: 'See progress' });
  else if (activeToday) out.push({ id: 'goal', tone: 'gold', title: (goal.goal - goal.minutes) + ' minutes to today’s goal', body: 'About ' + goal.minutes + ' of ' + goal.goal + ' minutes done. A lesson is about five minutes.', href: '/skills/', cta: 'Next lesson' });

  const due = dueCards(state);
  if (due) out.push({ id: 'cards', tone: 'blue', title: due + ' flashcard' + (due === 1 ? ' is' : 's are') + ' due', body: 'Reviewing on the due day is what moves a card into long-term memory.', href: '/cards/?due=1', cta: 'Review now' });

  // Weakest lesson the learner has played.
  const weak = Object.entries(state.skills || {}).filter(([id, v]) => skillLessons[id] && v?.best != null && v.best < 70).sort((a, b) => a[1].best - b[1].best)[0];
  if (weak) out.push({ id: 'weak', tone: 'accent', title: 'Revisit ' + skillLessons[weak[0]].title, body: 'Your best first-try accuracy there is ' + weak[1].best + '%. One replay with the worked steps usually lifts it.', href: '/skills/?lesson=' + weak[0], cta: 'Replay lesson' });

  if (!out.length || (!activeToday && !out.some((m) => m.id === 'comeback' || m.id === 'streak'))) out.push({ id: 'start', tone: 'accent', title: greeting(h) + (name ? ', ' + name : ''), body: d.mode === 'rest' ? 'Enjoy the rest day.' : 'Today: ' + (d.mode === 'light' ? 'light review' : strands.technical.items[d.tech].title) + ', ' + d.minutes + ' minutes. Start with one lesson.', href: '/skills/', cta: 'Begin' });

  // A finished study week.
  const first = i - (i % 7);
  const week = plan.slice(first, first + 7).filter((x) => x.mode !== 'rest');
  if (week.length && week.every((x) => state.completed[x.date])) out.push({ id: 'week', tone: 'good', title: 'Week ' + (Math.floor(i / 7) + 1) + ' complete', body: 'Every study session this week is done.', href: '/plan/', cta: 'See the plan' });
  return out;
}
