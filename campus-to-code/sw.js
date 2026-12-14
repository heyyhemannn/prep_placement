const cacheName = 'campus-to-code-6';
const shell = ['./','./index.html','./app.js','./sync.js','./supabase-client.js','./videos.js','./labs.js','./plan.js','./lessons.js','./practice.js','./quest.png','./space.woff2','./styles.css','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png'];

const audioTracks = [
  ['en','quant',17], ['en','logic',8], ['en','english',10], ['en','technical',32],
  ['te','quant',17], ['te','logic',8],
];
const audio = audioTracks.flatMap(([lang,track,count])=>Array.from({length:count},(_,i)=>'./audio/'+lang+'-'+track+'-'+i+'.mp3'));
const files = [...shell, ...audio];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith('campus-to-code-') && name!==cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method!=='GET' || url.origin!==location.origin) return;
  url.hash = '';
  const asset = files.find(file => new URL(file,self.registration.scope).href===url.href);
  if (!asset) return;
  if (asset.startsWith('./audio/') && request.headers.has('range')) {
    event.respondWith(audioRange(request));
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(request.mode==='navigate' ? './index.html' : asset);
    return cached || fetch(request);
  })());
});

async function audioRange(request) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request.url);
  if (!cached) return fetch(request);
  const bytes = await cached.arrayBuffer();
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range'));
  const start = Number(range?.[1]);
  const end = range?.[2] ? Math.min(Number(range[2]),bytes.byteLength-1) : bytes.byteLength-1;
  if (!range || start>end) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.byteLength}});
  return new Response(bytes.slice(start,end+1),{status:206,headers:{
    'Content-Type':'audio/mpeg','Accept-Ranges':'bytes',
    'Content-Range':`bytes ${start}-${end}/${bytes.byteLength}`,'Content-Length':String(end-start+1),
  }});
}
