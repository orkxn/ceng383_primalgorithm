import { useEffect, useMemo, useRef, useState } from 'react';
import GraphView from './GraphView.jsx';
import { Html } from './Quiz.jsx';
import { buildSteps, nm } from '../core/steps.js';

// Warm-up before the lab: the learner clicks the EDGE Prim adds next, on a tiny graph.
// Wrong clicks are explained (loop / not touching the tree / leaves the tree but is dearer).
export default function PickEdge({ graph: g, start = 0, onDone }) {
  const steps = useMemo(() => buildSteps(g, start), [g, start]);
  const adds = useMemo(() => steps.map((s, i) => [s, i]).filter(([s]) => s.kind === 'add' && s.parent >= 0), [steps]);
  const [k, setK] = useState(0);
  const [fb, setFb] = useState(null);
  const fired = useRef(false);
  const finished = k === adds.length;
  const curIdx = k === 0 ? 1 : adds[k - 1][1];
  const st = steps[curIdx].after;
  const N = i => `<b>${nm(g, i)}</b>`;
  const treeVs = st.inTree.map((t, i) => t ? nm(g, i) : null).filter(Boolean);
  const cost = st.treeEdges.reduce((a, ei) => a + g.edges[ei][2], 0);

  useEffect(() => { if (finished && !fired.current) { fired.current = true; if (onDone) onDone(); } }, [finished]); // eslint-disable-line

  const pick = ei => {
    if (finished) return;
    const target = adds[k][0], [u, v, w] = g.edges[ei], tw = g.edges[target.edge][2];
    if (ei === target.edge) {
      setK(k + 1);
      setFb({ kind: 'good', html: `<b>Yes.</b> ${N(u)}–${N(v)} (cost ${w}) is the cheapest edge leaving the tree, so ${N(target.vertex)} joins.` });
    } else if (st.treeEdges.includes(ei)) {
      setFb({ kind: 'bad', html: `${N(u)}–${N(v)} is already part of the tree.` });
    } else if (st.inTree[u] && st.inTree[v]) {
      setFb({ kind: 'bad', html: `Both ends of ${N(u)}–${N(v)} are already in the tree. Adding it would close a <b>loop</b>, and a tree has no loops.` });
    } else if (!st.inTree[u] && !st.inTree[v]) {
      setFb({ kind: 'bad', html: `${N(u)}–${N(v)} does not touch the tree. Prim grows <i>one connected tree</i>, so the new edge must leave the tree: one end inside, one end outside (the dashed edges).` });
    } else {
      const [tu, tv] = g.edges[target.edge];
      setFb({ kind: 'bad', html: `${N(u)}–${N(v)} does leave the tree, but it costs ${w}. The edge ${N(tu)}–${N(tv)} leaves the tree too and costs only ${tw}. Prim takes the <b>cheapest</b>.` });
    }
  };

  return (
    <div className="cols">
      <div className="frame">
        <GraphView graph={g} label="Click the edge that Prim adds next" onEdge={finished ? null : pick}
          vertex={i => ({ cls: st.inTree[i] ? 'v-tree' : 'v-far' })}
          edge={ei => {
            const [u, v] = g.edges[ei];
            let cls = '';
            if (st.treeEdges.includes(ei)) cls = 'e-tree' + (k > 0 && adds[k - 1][0].edge === ei ? ' e-new' : '');
            else if (st.inTree[u] !== st.inTree[v]) cls = 'e-cand';
            return { cls, aria: `Edge ${nm(g, u)} to ${nm(g, v)}, cost ${g.edges[ei][2]}${cls.includes('e-cand') ? ', leaves the tree' : ''}` };
          }} />
      </div>
      <div>
        <div className="panel">
          <p><b>Tree so far:</b> {'{'}{treeVs.join(', ')}{'}'}, cost {cost}.</p>
          {finished
            ? <p className="fb good"><b>All {g.names.length - 1} edges placed.</b> Total cost <b>{cost}</b>. You just ran Prim's algorithm by hand!</p>
            : <p className="your-turn"><b>Your turn ({k + 1} of {adds.length}).</b> The <b>dashed</b> edges leave the tree. Click the one Prim adds.</p>}
          {fb && <Html as="div" className={`fb ${fb.kind}`} role="alert" html={fb.html} />}
          <button className="btn sm" onClick={() => { setK(0); setFb(null); fired.current = false; }}>Start over</button>
        </div>
      </div>
    </div>
  );
}
