// Depth tier badge: A exam-critical, B strong concepts, C interview depth only.
export const TIER_NAMES = { A: 'Exam-critical', B: 'Strong concepts', C: 'Interview only' };
const EXAM_SHORT = { 'tcs-foundation': 'TCS Foundation', 'tcs-advanced': 'TCS Advanced', 'deloitte-nla': 'Deloitte NLA' };
export default function TierPill({ meta, long = false }) {
  if (!meta) return null;
  return <span className={'pill tier-' + meta.tier} title={TIER_NAMES[meta.tier] + (meta.exams.length ? ' · ' + meta.exams.map((e) => EXAM_SHORT[e]).join(', ') : '')}>Tier {meta.tier}{long ? ' · ' + TIER_NAMES[meta.tier] : ''}</span>;
}
export const examNames = (meta) => (meta?.exams || []).map((e) => EXAM_SHORT[e]);
