// A second copy of progress in IndexedDB. localStorage stays the main store (the classic edition reads it),
// and this copy restores progress if localStorage is cleared or full. Failures are silent: it is only a backup.
const DB = 'campus-to-code', STORE = 'state';
let opening;
const open = () => (opening ??= new Promise((res, rej) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(STORE);
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
}));
const tx = async (mode, fn) => {
  const db = await open();
  return new Promise((res, rej) => { const t = db.transaction(STORE, mode); const q = fn(t.objectStore(STORE)); t.oncomplete = () => res(q?.result); t.onerror = () => rej(t.error); });
};
let timer;
export function backup(state) {
  if (typeof indexedDB === 'undefined') return;
  clearTimeout(timer);
  timer = setTimeout(() => { tx('readwrite', (s) => s.put(JSON.parse(JSON.stringify(state)), 'progress')).catch(() => {}); }, 1000);
}
export const restore = () => (typeof indexedDB === 'undefined' ? Promise.resolve(null) : tx('readonly', (s) => s.get('progress')).catch(() => null));
