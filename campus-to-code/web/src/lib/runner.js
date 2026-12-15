// Runs a program against test cases and returns a verdict per test.
// Python: Pyodide in a worker. JavaScript: a sandboxed worker. C, C++, Java: the free public Judge0 CE.
const JUDGE0 = 'https://ce.judge0.com';
export const LANGS = {
  python: { label: 'Python 3', where: 'In your browser (Pyodide)', limit: 6000 },
  javascript: { label: 'JavaScript', where: 'In your browser', limit: 3000 },
  cpp: { label: 'C++ 17', where: 'Judge0 CE (online)', id: 105 },
  c: { label: 'C', where: 'Judge0 CE (online)', id: 103 },
  java: { label: 'Java 17', where: 'Judge0 CE (online)', id: 91 },
};

export const STARTERS = {
  python: 'import sys\n\ndef main():\n    data = sys.stdin.read().split()\n    # Read the input as described, solve, and print the answer.\n\nmain()\n',
  javascript: '// input holds all of stdin; readline() returns the next line.\nconst data = input.trim().split(/\\s+/);\n// Solve and print with console.log(answer).\n',
  cpp: '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Read the input as described, solve, and print the answer.\n    return 0;\n}\n',
  c: '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main(void) {\n    /* Read the input as described, solve, and print the answer. */\n    return 0;\n}\n',
  java: 'import java.util.*;\nimport java.io.*;\n\npublic class Main {\n    public static void main(String[] args) throws IOException {\n        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));\n        // Read the input as described, solve, and print the answer.\n    }\n}\n',
};

export const normalize = (t) => String(t ?? '').replace(/\r\n/g, '\n').split('\n').map((l) => l.trimEnd()).join('\n').replace(/\n+$/, '');

// ---- Local workers --------------------------------------------------------------------------
const pools = {};
function worker(lang) {
  if (pools[lang]) return pools[lang];
  const w = new Worker(import.meta.env.BASE_URL + 'workers/' + (lang === 'python' ? 'py' : 'js') + '-worker.js');
  const state = { w, seq: 0, waiting: new Map(), ready: lang !== 'python' ? Promise.resolve() : null };
  state.ready ??= new Promise((res, rej) => {
    const t = setTimeout(() => rej(Error('Python took too long to load. Check your connection; the first load downloads about 10 MB.')), 60000);
    state.onReady = () => { clearTimeout(t); res(); };
  });
  w.onmessage = ({ data }) => {
    if (data.type === 'ready') return state.onReady?.();
    const cb = state.waiting.get(data.id);
    if (cb) { state.waiting.delete(data.id); cb(data); }
  };
  w.onerror = (e) => { state.onReady?.(); for (const cb of state.waiting.values()) cb({ ok: false, stdout: '', stderr: e.message || 'Worker error' }); state.waiting.clear(); };
  return (pools[lang] = state);
}
function kill(lang) { pools[lang]?.w.terminate(); delete pools[lang]; }
export function warmUp(lang) { if (lang === 'python') worker('python'); }

async function runLocal(lang, code, input) {
  const p = worker(lang);
  await p.ready;
  const id = ++p.seq;
  const limit = LANGS[lang].limit;
  return new Promise((resolve) => {
    const timer = setTimeout(() => { p.waiting.delete(id); kill(lang); resolve({ timeout: true, stdout: '', stderr: '', ms: limit }); }, limit);
    p.waiting.set(id, (r) => { clearTimeout(timer); resolve(r); });
    p.w.postMessage({ id, code, input });
  });
}

// ---- Judge0 CE --------------------------------------------------------------------------------
const b64 = (s) => { let out = ''; for (const b of new TextEncoder().encode(s)) out += String.fromCharCode(b); return btoa(out); };
const unb64 = (s) => (s ? new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0))) : '');
async function judge0(lang, code, tests) {
  let res;
  try {
    res = await fetch(JUDGE0 + '/submissions/batch?base64_encoded=true', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(20000),
      body: JSON.stringify({ submissions: tests.map((t) => ({ language_id: LANGS[lang].id, source_code: b64(code), stdin: b64(t.input), cpu_time_limit: 2 })) }),
    });
  } catch { throw Error('Could not reach the free Judge0 service. Check your connection, or switch to Python or JavaScript, which run in your browser.'); }
  if (res.status === 429) throw Error('The free Judge0 service is busy (rate limit). Wait a minute and try again, or use Python or JavaScript, which run in your browser.');
  if (!res.ok) throw Error('Judge0 returned ' + res.status + '. Try again shortly, or use Python or JavaScript.');
  const tokens = (await res.json()).map((x) => x.token).join(',');
  for (let tries = 0; tries < 30; tries++) {
    await new Promise((r) => setTimeout(r, tries ? 1200 : 800));
    const r = await fetch(JUDGE0 + '/submissions/batch?base64_encoded=true&fields=stdout,stderr,compile_output,status,time&tokens=' + tokens, { signal: AbortSignal.timeout(20000) });
    if (r.status === 429) throw Error('The free Judge0 service is busy (rate limit). Wait a minute and try again.');
    const { submissions } = await r.json();
    if (submissions.every((s) => s.status.id > 2)) return submissions.map((s) => ({
      status: s.status.id, statusText: s.status.description, stdout: unb64(s.stdout), stderr: unb64(s.stderr) || unb64(s.compile_output), ms: s.time ? Number(s.time) * 1000 : 0,
    }));
  }
  throw Error('Judge0 is taking too long. Try again in a moment.');
}

// ---- Public API --------------------------------------------------------------------------------
// Verdicts: AC accepted, WA wrong answer, TLE time limit, RE runtime error, CE compile error.
export async function runTests(lang, code, tests, onEach = () => {}) {
  const results = [];
  if (LANGS[lang].id) {
    const out = await judge0(lang, code, tests);
    out.forEach((r, i) => {
      const verdict = r.status === 6 ? 'CE' : r.status === 5 ? 'TLE' : r.status >= 7 ? 'RE' : normalize(r.stdout) === normalize(tests[i].output) ? 'AC' : 'WA';
      results.push({ ...tests[i], verdict, got: r.stdout, err: r.stderr, ms: Math.round(r.ms) });
    });
    onEach(results.slice());
    return results;
  }
  for (const t of tests) {
    const r = await runLocal(lang, code, t.input);
    const verdict = r.timeout ? 'TLE' : !r.ok ? (/SyntaxError/.test(r.stderr) ? 'CE' : 'RE') : normalize(r.stdout) === normalize(t.output) ? 'AC' : 'WA';
    results.push({ ...t, verdict, got: r.stdout, err: r.stderr, ms: Math.round(r.ms) });
    onEach(results.slice());
    if (verdict === 'CE') break;
  }
  return results;
}
export const verdictText = { AC: 'Accepted', WA: 'Wrong answer', TLE: 'Time limit exceeded', RE: 'Runtime error', CE: 'Compile / syntax error' };
