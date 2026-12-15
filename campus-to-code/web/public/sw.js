// Offline support. The build writes the file list into sw-files.json; VERSION changes each build.
const VERSION = 'c2c-__BUILD__';
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    try { const files = await (await fetch('./sw-files.json', { cache: 'no-store' })).json(); await cache.addAll(files); } catch {}
    self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== VERSION && key !== 'pyodide') await caches.delete(key);
    await self.clients.claim();
  })());
});
// App files: cache first. Everything else (Supabase, news, videos) always goes to the network.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // Pyodide (Python in the browser) is versioned and immutable: keep it after first use so Python runs offline.
  if (url.host === 'cdn.jsdelivr.net' && url.pathname.startsWith('/pyodide/')) {
    e.respondWith(caches.open('pyodide').then(async (c) => (await c.match(e.request)) || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; })));
    return;
  }
  if (url.origin !== location.origin) return;
  // The page itself: network first, so a new version shows on the next open; the cached copy is the offline fallback.
  if (e.request.mode === 'navigate') {
    e.respondWith((async () => {
      const cache = await caches.open(VERSION);
      try {
        const res = await fetch(e.request, { cache: 'no-store' });
        if (res.ok) cache.put('./index.html', res.clone());
        return res;
      } catch {
        return (await cache.match('./index.html')) || (await cache.match(e.request, { ignoreSearch: true })) || Response.error();
      }
    })());
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = await cache.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(e.request);
      if (res.ok && !url.pathname.includes('/classic/audio/')) cache.put(e.request, res.clone());
      return res;
    } catch {
      return (await cache.match('./index.html')) || Response.error();
    }
  })());
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const target = new URL('./#' + (e.notification.data?.url || '/'), self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((list) => {
    const open = list.find((c) => c.url.startsWith(self.registration.scope));
    return open ? open.navigate(target).then((c) => c?.focus()) : self.clients.openWindow(target);
  }));
});
