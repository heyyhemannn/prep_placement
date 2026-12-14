'use client';
import { useEffect } from 'react';
import { useProgress } from '@/lib/store';
import { coachMessages, goalProgress, istHour, profileOf } from '@/lib/coach';
import { actIndia } from '@/lib/shared';

const sentKey = 'campus-reminders-sent';
function once(id) {
  const day = actIndia(Date.now());
  let sent = {};
  try { sent = JSON.parse(localStorage.getItem(sentKey)) || {}; } catch {}
  if (sent.day !== day) sent = { day };
  if (sent[id]) return false;
  sent[id] = 1;
  localStorage.setItem(sentKey, JSON.stringify(sent));
  return true;
}
async function notify(title, body, url) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  try {
    const reg = await navigator.serviceWorker?.getRegistration?.();
    if (reg) reg.showNotification(title, { body, icon: '/classic/icon-192.png', tag: title, data: { url } });
    else { const n = new Notification(title, { body, icon: '/classic/icon-192.png', tag: title }); n.onclick = () => { focus(); location.href = url; }; }
  } catch {}
}

// Device reminders while the app is open or installed: the 9 AM and 4 PM news editions,
// your chosen study reminder, and a late-evening streak save. Each fires at most once a day per device.
export default function Reminders() {
  const { state, ready } = useProgress();
  useEffect(() => {
    if (!ready) return;
    const check = () => {
      const p = profileOf(state);
      if (!p?.notify) return;
      const h = istHour();
      const mins = h * 60 + Number(new Intl.DateTimeFormat('en-GB', { minute: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date()));
      const first = p.name ? p.name.split(/\s+/)[0] + ', ' : '';
      if (p.news !== false && mins >= 540 && mins < 600 && once('news-am')) notify('Morning edition is out', first + 'three tech stories to know before today’s practice.', '/news/');
      if (p.news !== false && mins >= 960 && mins < 1020 && once('news-pm')) notify('Evening edition is out', 'The afternoon’s tech and hiring news, with an interview angle for each.', '/news/');
      const [rh, rm] = String(p.remind || '19:00').split(':').map(Number);
      const goal = goalProgress(state);
      if (mins >= rh * 60 + rm && mins < rh * 60 + rm + 60 && !goal.met && once('study')) {
        const m = coachMessages(state, h)[0];
        notify(m.title, m.body, m.href);
      }
      if (mins >= 21 * 60 + 30 && !goal.lessons && !goal.minutes && once('streak')) {
        const m = coachMessages(state, h).find((x) => x.id === 'streak');
        if (m) notify(m.title, m.body, m.href);
      }
    };
    check();
    const t = setInterval(check, 60000);
    return () => clearInterval(t);
  }, [ready, state]);
  return null;
}
