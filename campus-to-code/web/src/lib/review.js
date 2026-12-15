import { actAdd, actRemove } from './shared';
import { stamp } from './dates';

// Spaced repetition for syllabus topics: first review 1 day after completing, then 3, 7 and 21 days.
// Stage 1–4 = waiting for that review; stage 5 = mastered. Records live in state.topicReviews.
export const INTERVALS = [1, 3, 7, 21];
export const MASTERED = 5;

export function reviewState(state, key, today = stamp()) {
  const r = state.topicReviews?.[key];
  if (!r || !r.stage) return { status: 'new' };
  if (r.stage >= MASTERED) return { status: 'mastered', stage: r.stage };
  return { status: r.due <= today ? 'due' : 'scheduled', stage: r.stage, due: r.due, inDays: r.due - today };
}

export function toggleComplete(update, key, title) {
  update((s) => {
    s.topicReviews ??= {};
    if (s.topicReviews[key]?.stage) { s.topicReviews[key] = { stage: 0, due: 0, at: Date.now() }; actRemove(s, 'topic', key); }
    else { s.topicReviews[key] = { stage: 1, due: stamp() + INTERVALS[0], at: Date.now() }; actAdd(s, 'topic', key, title); }
  });
}

// Recalled it: move to the next interval. Forgot: start the 1-day cycle again. Only acts when due, so replays are idempotent.
export function review(update, key, title, remembered) {
  update((s) => {
    const r = s.topicReviews?.[key];
    const today = stamp();
    if (!r?.stage || r.stage >= MASTERED || r.due > today) return;
    const stage = remembered ? r.stage + 1 : 1;
    s.topicReviews[key] = { stage, due: stage >= MASTERED ? 0 : today + INTERVALS[stage - 1], at: Date.now() };
    actAdd(s, 'review', key, title);
  });
}

export function dueTopics(state, today = stamp()) {
  return Object.entries(state.topicReviews || {})
    .filter(([, r]) => r?.stage && r.stage < MASTERED && r.due <= today)
    .sort((a, b) => a[1].due - b[1].due)
    .map(([key, r]) => ({ key, ...r, late: today - r.due }));
}

// Topic mastery 0–100: completing it 40, best practice score up to 30, review cycle progress up to 30.
export function topicMastery(state, key) {
  const r = state.topicReviews?.[key];
  const q = state.topicQuiz?.[key];
  const done = r?.stage ? 40 : 0;
  const quiz = q?.total ? Math.round((q.right / q.total) * 30) : 0;
  const cycle = r?.stage ? Math.round((Math.min(r.stage, MASTERED) - 1) / (MASTERED - 1) * 30) : 0;
  return done + quiz + cycle;
}
export function moduleMastery(state, mod) {
  if (!mod.topics.length) return 0;
  return Math.round(mod.topics.reduce((n, t) => n + topicMastery(state, mod.id + ':' + t.id), 0) / mod.topics.length);
}
