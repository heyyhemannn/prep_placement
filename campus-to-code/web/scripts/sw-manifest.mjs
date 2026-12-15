// After `vite build`: list the app files for offline caching and stamp the service worker version.
import { readdirSync, statSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const dist = path.resolve('dist');
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    const rel = path.relative(dist, full).split(path.sep).join('/');
    if (statSync(full).isDirectory()) { if (rel !== 'classic/audio') walk(full); continue; }
    if (rel === 'sw.js' || rel === 'sw-files.json') continue;
    // Problem sets carry ~9 MB of hidden tests: each is cached the first time it is opened instead of on install.
    if (/^assets\/p\d-[a-z-]+-[\w-]+\.js$/.test(rel)) continue;
    files.push('./' + rel);
  }
})(dist);
files.push('./');
writeFileSync(path.join(dist, 'sw-files.json'), JSON.stringify(files));
const sw = path.join(dist, 'sw.js');
writeFileSync(sw, readFileSync(sw, 'utf8').replace('__BUILD__', Date.now().toString(36)));
console.log('Offline list: ' + files.length + ' files');
