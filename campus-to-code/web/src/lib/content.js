import { useEffect, useState } from 'react';
import index from '@/generated/content-index.json';

// Full module and problem files load on demand (each becomes its own cached chunk, so they work offline).
const moduleFiles = import.meta.glob('../../../content/*.json', { import: 'default' });
const problemFiles = import.meta.glob('../../../content/problems/*.json', { import: 'default' });

export const modules = index.modules;
export const problemIndex = index.problems;
export const moduleById = Object.fromEntries(modules.map((m) => [m.id, m]));
export const topicTitle = (key) => { const [m, t] = key.split(':'); return moduleById[m]?.topics.find((x) => x.id === t)?.title || t; };
export const allTopicKeys = modules.flatMap((m) => m.topics.map((t) => m.id + ':' + t.id));

const cache = {};
export function loadModule(id) {
  const load = moduleFiles['../../../content/' + id + '.json'];
  if (!load) return Promise.reject(Error('Unknown module ' + id));
  return (cache['m:' + id] ??= load());
}
// Topic visuals live in content/visuals/<module>.json; a module without a file has none yet.
const visualFiles = import.meta.glob('../../../content/visuals/*.json', { import: 'default' });
export function loadVisuals(id) {
  const load = visualFiles['../../../content/visuals/' + id + '.json'];
  return (cache['v:' + id] ??= load ? load().then((f) => f.visuals) : Promise.resolve({}));
}
export async function loadProblem(id) {
  const meta = problemIndex.find((p) => p.id === id);
  if (!meta) throw Error('Unknown problem ' + id);
  const file = await (cache['p:' + meta.file] ??= problemFiles['../../../content/problems/' + meta.file + '.json']());
  return file.problems.find((p) => p.id === id);
}

// React helper: {data, error} for any loader.
export function useLoad(loader, key) {
  const [state, setState] = useState({ data: null, error: null, key: null });
  useEffect(() => {
    let live = true;
    setState({ data: null, error: null, key });
    loader().then((data) => live && setState({ data, error: null, key }), (error) => live && setState({ data: null, error, key }));
    return () => { live = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return state.key === key ? state : { data: null, error: null };
}

// Problem of the day: the same pick on every device for a given India date.
export function dailyProblem(day) {
  if (!problemIndex.length) return null;
  return problemIndex[(day * 7919) % problemIndex.length];
}
