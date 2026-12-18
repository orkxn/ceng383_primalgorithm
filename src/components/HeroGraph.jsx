import { useEffect, useMemo, useState } from 'react';
import GraphView from './GraphView.jsx';
import Icon from './Icon.jsx';
import { buildSteps, nm } from '../core/steps.js';

// The landing-page visual: Prim runs by itself on a small graph and loops.
// With reduced motion the final tree is shown and nothing moves until the user presses play.
export default function HeroGraph({ graph: g }) {
  const steps = useMemo(() => buildSteps(g, 0), [g]);
  const last = steps.length - 1;
  const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [idx, setIdx] = useState(reduce ? last : 0);
  const [playing, setPlaying] = useState(!reduce);

  useEffect(() => {
    if (!playing) return undefined;
    const t = setTimeout(() => setIdx(i => (i >= last ? 0 : i + 1)), idx >= last ? 3400 : idx === 0 ? 900 : 1150);
    return () => clearTimeout(t);
  }, [idx, playing, last]);

  const s = steps[idx], st = s.after;
  const weight = st.treeEdges.reduce((a, ei) => a + g.edges[ei][2], 0);
  const caption = s.kind === 'init' ? <>Start at <b>{nm(g, s.vertex)}</b>: grow one tree from here</>
    : s.kind === 'done' ? <>Minimum spanning tree found: <b>weight {s.total}</b></>
    : s.parent < 0 ? <><b>{nm(g, s.vertex)}</b> is the first vertex of the tree</>
    : <>Cheapest edge leaving the tree: <b>{nm(g, s.parent)}–{nm(g, s.vertex)}</b> ({s.weight})</>;

  return (
    <div className="canvas-card">
      <GraphView graph={g} label="Prim's algorithm growing a minimum spanning tree"
        vertex={i => ({
          cls: (st.inTree[i] ? 'v-tree' : st.key[i] < Infinity ? 'v-front' : 'v-far') + (s.kind === 'add' && s.vertex === i ? ' v-cur' : ''),
          badge: !st.inTree[i] && st.key[i] < Infinity ? String(st.key[i]) : '',
        })}
        edge={ei => {
          const [u, v] = g.edges[ei];
          if (st.treeEdges.includes(ei)) return { cls: 'e-tree' + (s.kind === 'add' && s.edge === ei ? ' e-new' : '') };
          if (st.inTree[u] && st.inTree[v]) return { cls: 'e-rej' };
          if (st.inTree[u] !== st.inTree[v]) return { cls: 'e-cand' };
          return {};
        }} />
      <div className="canvas-bar">
        <button className="btn sm icon ghost" aria-label={playing ? 'Pause the animation' : 'Play the animation'} onClick={() => setPlaying(!playing)}>
          <Icon name={playing ? 'pause' : 'play'} />
        </button>
        <span className="grow" aria-live="off">{caption}</span>
        <span>Weight <b>{weight}</b> · {st.treeEdges.length}/{g.names.length - 1} edges</span>
      </div>
    </div>
  );
}
