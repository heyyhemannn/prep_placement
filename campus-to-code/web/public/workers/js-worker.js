// Runs JavaScript in an isolated worker (no page, no DOM). input is the whole stdin; readline() returns one line.
onmessage = ({ data }) => {
  const out = [], err = [];
  const lines = data.input.split('\n');
  let at = 0;
  const show = (x) => (typeof x === 'string' ? x : JSON.stringify(x));
  const con = { log: (...a) => out.push(a.map(show).join(' ')), error: (...a) => err.push(a.map(show).join(' ')) };
  const t0 = performance.now();
  try {
    new Function('input', 'readline', 'console', 'print', '"use strict";\n' + data.code)(data.input, () => (at < lines.length ? lines[at++] : null), con, con.log);
    postMessage({ id: data.id, stdout: out.length ? out.join('\n') + '\n' : '', stderr: err.join('\n'), ok: true, ms: performance.now() - t0 });
  } catch (e) {
    postMessage({ id: data.id, stdout: out.join('\n'), stderr: (e && e.stack) || String(e), ok: false, ms: performance.now() - t0 });
  }
};
