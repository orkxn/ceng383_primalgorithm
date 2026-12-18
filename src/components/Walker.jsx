import { useEffect, useRef, useState } from 'react';
import GraphView from './GraphView.jsx';
import { Html } from './Quiz.jsx';
import { nm } from '../core/steps.js';

// Steps through a sequence of edges: seq = [{ ei, to, w, text }]
export default function Walker({ graph: g, seq, startV, title, onEnd }) {
  const [k, setK] = useState(0);
  const fired = useRef(false);
  const edges = new Set(seq.slice(0, k).map(s => s.ei));
  const inT = new Set([startV, ...seq.slice(0, k).map(s => s.to)]);
  const lastV = k ? seq[k - 1].to : startV;
  useEffect(() => { if (k === seq.length && !fired.current) { fired.current = true; if (onEnd) onEnd(); } }, [k]); // eslint-disable-line
  return (
    <div className="card">
      <h4>{title}</h4>
      <div className="frame"><GraphView graph={g} label={title}
        vertex={i => ({ cls: inT.has(i) ? 'v-tree' + (i === lastV ? ' v-cur' : '') : 'v-far' })}
        edge={ei => ({ cls: edges.has(ei) ? 'e-tree' + (k && seq[k - 1].ei === ei ? ' e-new' : '') : '' })} /></div>
      <div className="walkctl">
        <button className="btn sm" disabled={k === 0} onClick={() => setK(k - 1)}>Back</button>
        <button className="btn sm primary" disabled={k === seq.length} onClick={() => setK(k + 1)}>Next</button>
        <span className="muted">Edges: {k} of {seq.length} · cost so far: {seq.slice(0, k).reduce((a, s) => a + s.w, 0)}</span>
      </div>
      <div className="walktext" aria-live="polite">
        {k ? <Html html={seq[k - 1].text} /> : <>Start at <b>{nm(g, startV)}</b>: the tree is just that one vertex.</>}
      </div>
    </div>
  );
}
