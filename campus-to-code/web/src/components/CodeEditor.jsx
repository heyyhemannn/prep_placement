import { useEffect, useRef } from 'react';
import { EditorView, basicSetup } from 'codemirror';
import { EditorState, Compartment } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import { indentWithTab } from '@codemirror/commands';
import { python } from '@codemirror/lang-python';
import { javascript } from '@codemirror/lang-javascript';
import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { oneDark } from '@codemirror/theme-one-dark';

const langs = { python, javascript, c: cpp, cpp, java };

// CodeMirror 6 editor. Tab indents; Escape then Tab moves focus out, so the page stays keyboard-navigable.
export default function CodeEditor({ value, onChange, lang, dark, onRun, label = 'Code editor' }) {
  const host = useRef(null);
  const view = useRef(null);
  const lc = useRef(new Compartment());
  const tc = useRef(new Compartment());
  const cb = useRef({ onChange, onRun });
  cb.current = { onChange, onRun };

  useEffect(() => {
    view.current = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          basicSetup,
          keymap.of([indentWithTab, { key: 'Mod-Enter', run: () => { cb.current.onRun?.(); return true; } }]),
          lc.current.of(langs[lang]()),
          tc.current.of(dark ? oneDark : []),
          EditorView.contentAttributes.of({ 'aria-label': label }),
          EditorView.updateListener.of((u) => { if (u.docChanged) cb.current.onChange(u.state.doc.toString()); }),
        ],
      }),
    });
    return () => view.current.destroy();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { view.current?.dispatch({ effects: lc.current.reconfigure(langs[lang]()) }); }, [lang]);
  useEffect(() => { view.current?.dispatch({ effects: tc.current.reconfigure(dark ? oneDark : []) }); }, [dark]);
  // Replace the document only when it changes from outside (switching language or resetting).
  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } });
  }, [value]);

  return <div ref={host} className="code-editor" />;
}
