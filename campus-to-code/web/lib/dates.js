import { plan } from './shared';
const indiaDate = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Kolkata' });
const full = new Intl.DateTimeFormat('en-IN', { dateStyle: 'full', timeZone: 'Asia/Kolkata' });
export function todayIndex() {
  const p = Object.fromEntries(indiaDate.formatToParts().map(({ type, value }) => [type, value]));
  const today = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day));
  return Math.min(plan.length - 1, Math.max(0, Math.round((today - Date.UTC(2026, 11, 15)) / 86400000)));
}
export const stamp = () => Math.floor(Date.now() / 86400000 + 5.5 / 24);
export const dateLabel = (date) => full.format(new Date(date + 'T12:00:00Z'));
export const trackName = (t) => ({ quant: 'Quant', logic: 'Reasoning', technical: 'Technical', english: 'English' })[t] || t;
