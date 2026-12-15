// Runs Python in the browser with Pyodide (CPython compiled to WebAssembly). No server involved.
importScripts('https://cdn.jsdelivr.net/pyodide/v0.29.5/full/pyodide.js');
const ready = loadPyodide().then((py) => { postMessage({ type: 'ready' }); return py; });
const RUNNER = `
import sys, io, traceback
__o, __e = io.StringIO(), io.StringIO()
# A fresh reader over fd 0 each run, so input(), sys.stdin, sys.stdin.buffer and open(0) all see this test's input.
sys.stdin = io.TextIOWrapper(io.BufferedReader(io.FileIO(0, 'rb', closefd=False)), encoding='utf-8')
sys.stdout, sys.stderr = __o, __e
__ok = True
try:
    exec(compile(__src, 'solution.py', 'exec'), {'__name__': '__main__'})
except SystemExit as __x:
    __ok = __x.code in (None, 0)
except BaseException:
    __ok = False
    traceback.print_exc(file=__e)
finally:
    sys.stdout, sys.stderr = sys.__stdout__, sys.__stderr__
(__o.getvalue(), __e.getvalue(), __ok)
`;
onmessage = async ({ data }) => {
  const py = await ready;
  const t0 = performance.now();
  try {
    py.globals.set('__src', data.code);
    let pos = 0;
    const bytes = new TextEncoder().encode(data.input);
    py.setStdin({ read: (buf) => { const n = Math.min(buf.length, bytes.length - pos); buf.set(bytes.subarray(pos, pos + n)); pos += n; return n; }, isatty: false });
    const res = py.runPython(RUNNER);
    const [stdout, stderr, ok] = res.toJs();
    res.destroy();
    postMessage({ id: data.id, stdout, stderr, ok, ms: performance.now() - t0 });
  } catch (e) {
    postMessage({ id: data.id, stdout: '', stderr: String(e), ok: false, ms: performance.now() - t0 });
  }
};
