// The code shown in the lab is the real source text of prim() from src/core/prim.js.
// Lines tagged with a trailing //@name comment can be highlighted; lines that only record
// events for the UI (emit / snap) are hidden.
import source from '../core/prim.js?raw';

function load() {
  const all = source.split(/\r?\n/);
  const s = all.findIndex(l => l.startsWith('function prim('));
  let e = s;
  while (all[e] !== '}') e++;
  const lines = [], tags = {};
  for (const raw of all.slice(s, e + 1)) {
    if (/emit\(|const emit =|const snap =/.test(raw)) continue;
    const m = raw.match(/\s*\/\/@(\w+)\s*$/);
    const text = raw.replace(/\s*\/\/@\w+\s*$/, '').replace(/\s+$/, '');
    if (m) (tags[m[1]] = tags[m[1]] || []).push(lines.length);
    lines.push(text);
  }
  return { lines, tags };
}
export const CODE = load();

// which tagged lines run in a step
export function linesFor(step) {
  switch (step.kind) {
    case 'init': case 'newcomp': return ['init', 'key0', 'push0'];
    case 'done': return ['while'];
    default: {
      const t = ['while', 'pop'];
      if (step.discarded.length) t.push('stale');
      t.push('join', 'edge', 'loop', 'test');
      if (step.relaxed.length) t.push('relax', 'push');
      return t;
    }
  }
}

// "line 23" or "lines 3-5, 17": one or more tags merged, consecutive lines shown as a range
export const lineLabel = (...tags) => {
  const a = [...new Set(tags.flatMap(t => CODE.tags[t] || []))].sort((x, y) => x - y).map(i => i + 1);
  const parts = [];
  for (let i = 0; i < a.length;) {
    let j = i;
    while (j + 1 < a.length && a[j + 1] === a[j] + 1) j++;
    parts.push(j > i ? `${a[i]}-${a[j]}` : String(a[i]));
    i = j + 1;
  }
  return (a.length > 1 ? 'lines ' : 'line ') + parts.join(', ');
};
