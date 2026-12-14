// Copies the classic edition into public/classic so sections not yet rebuilt in React stay one tap away.
import { cpSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const target = path.resolve(root, 'web', 'public', 'classic');
mkdirSync(target, { recursive: true });
for (const file of ['index.html','styles.css','study.bundle.js','supabase-client.js','sw.js','icon.svg','icon-192.png','icon-512.png','manifest.webmanifest','space.woff2','quest.png','audio']) {
  const from = path.join(root, file);
  if (existsSync(from)) cpSync(from, path.join(target, file), { recursive: true });
}
console.log('Classic edition copied to public/classic');
