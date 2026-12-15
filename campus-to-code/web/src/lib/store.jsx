import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createSync } from './cloud';
import { plan, labs, questXP, skillXP, actDays, actIndia, actStreaks } from './shared';
import { todayIndex } from './dates';
import { backup, restore } from './idb';

// Same storage key and shape as the classic edition, so both editions read one record of progress.
const STATE_KEY = 'campus-to-code-v1';
export const defaults = () => ({ activity: {}, skills: {}, live: {}, questWins: {}, questReviews: {}, buildTasks: {}, credentials: {}, careerPrefs: {}, drills: {}, checkins: {}, studyNotes: {}, bookmarks: {}, completed: {}, tasks: {}, goals: {}, passed: {}, drafts: {}, studied: {}, history: {}, briefs: {}, focus: 0, review: {}, notes: {}, scores: {}, mistakes: {}, focusSessions: {}, xp: 0, log: [], topicReviews: {}, topicQuiz: {}, solved: {}, code: {}, mockRuns: {} });

function read() {
  try { return { ...defaults(), ...JSON.parse(localStorage.getItem(STATE_KEY) || '{}') }; } catch { return defaults(); }
}

const Ctx = createContext(null);
let engine = null;
let shared = null;

export function ProgressProvider({ children }) {
  const ref = useRef(null);
  const [version, setVersion] = useState(0);
  const [ready, setReady] = useState(false);
  const [storageFull, setStorageFull] = useState(false);
  const [cloud, setCloud] = useState({ status: 'Device only', message: '', email: '', signedIn: false, recovery: false });
  const bump = useCallback(() => setVersion((v) => v + 1), []);

  const persist = useCallback(() => {
    try { localStorage.setItem(STATE_KEY, JSON.stringify(ref.current)); setStorageFull(false); } catch { setStorageFull(true); }
    backup(ref.current);
  }, []);

  useEffect(() => {
    // One state object and one sync engine per page load, even under React strict mode.
    const fresh = !shared && !localStorage.getItem(STATE_KEY);
    shared ??= read();
    ref.current = shared;
    // localStorage was empty: bring back the IndexedDB copy, if this browser has one.
    if (fresh) restore().then((saved) => { if (saved && !localStorage.getItem(STATE_KEY)) { Object.assign(shared, saved); persist(); engine?.changed(); bump(); } });
    engine ??= createSync(shared, persist, bump, setCloud);
    setReady(true);
    const onStorage = (e) => { if (e.key === STATE_KEY && e.newValue) { Object.assign(shared, JSON.parse(e.newValue)); bump(); } };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [persist, bump]);

  // Every change goes through update(): mutate, save on this device, then queue a cloud sync.
  const update = useCallback((mutate) => {
    if (!ref.current) return;
    mutate(ref.current);
    // XP is always the sum of best scores, exactly as the sync engine derives it, so it can never drift.
    ref.current.xp = Object.values(ref.current.scores || {}).reduce((sum, n) => sum + 10 * n, 0);
    persist();
    engine?.changed();
    bump();
  }, [persist, bump]);

  const value = useMemo(() => ({ state: ref.current, ready, version, update, cloud, storageFull, account: engine }), [ready, version, update, cloud, storageFull]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useProgress() {
  const ctx = useContext(Ctx);
  if (!ctx) throw Error('useProgress must be inside ProgressProvider');
  return ctx;
}

// Study-day streak, the same rule as the classic edition: consecutive finished study days.
export function studyStreak(state) {
  const eligible = plan.slice(0, todayIndex() + 1).filter((d) => d.mode !== 'rest').reverse();
  if (eligible[0] && !state.completed[eligible[0].date]) eligible.shift();
  let count = 0;
  for (const d of eligible) { if (!state.completed[d.date]) break; count++; }
  return count;
}

// XP comes only from finished work, and each reward can be earned once, so replays never inflate it.
export function rankStats(state) {
  const finished = plan.filter((d) => d.mode !== 'rest' && state.completed[d.date]).length;
  const labsDone = labs.filter((_, i) => state.passed[i]).length;
  const points = (state.xp || 0) + finished * 40 + labsDone * 25 + questXP(state) + skillXP(state.skills);
  return { finished, labsDone, points, level: 1 + Math.floor(points / 200), into: points % 200 };
}

export function activityToday(state) {
  const today = actIndia(Date.now());
  const days = actDays(state);
  return { today, days, day: days[today], streaks: actStreaks(days, today) };
}
