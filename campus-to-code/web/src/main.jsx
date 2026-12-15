import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);

// Offline support: cache the app shell and lessons after the first visit.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
      // Look for a new version whenever the app comes back to the screen.
      document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
    } catch {}
  });
  // When a new version takes over an open tab, reload once so the new layout shows.
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  // Never during a timed mock or a code run: the new version then shows on the next page change or open.
  const busy = () => /mock|\/problems\/|\/code/.test(location.hash);
  const swap = () => { if (!reloaded) { reloaded = true; location.reload(); } };
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) return;
    if (!busy()) swap(); else addEventListener('hashchange', () => { if (!busy()) swap(); });
  });
}
