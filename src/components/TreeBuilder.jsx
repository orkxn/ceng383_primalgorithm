import { useMemo, useState } from 'react';
import GraphView from './GraphView.jsx';
import { checkSpanningTree } from '../core/graphlib.js';
import { nm } from '../core/steps.js';

// The learner lays roads/cables by clicking edges; a live checklist shows the three
// conditions of a spanning tree (connected, no loop, n − 1 edges) and the cost.
export default function TreeBuilder({ graph, onChange, label, checklist = true, children }) {
  const [sel, setSel] = useState([]);
  const n = graph.names.length;
  const r = useMemo(() => checkSpanningTree(graph, sel), [graph, sel]);
  const change = next => { setSel(next); if (onChange) onChange(checkSpanningTree(graph, next), next); };
  const toggle = ei => change(sel.includes(ei) ? sel.filter(e => e !== ei) : [...sel, ei]);
  const touched = new Set(); sel.forEach(e => { touched.add(graph.edges[e][0]); touched.add(graph.edges[e][1]); });

  const row = (ok, text) => <li className={ok ? 'ok' : 'no'}><span className="mark" aria-hidden="true">{ok ? '✓' : ''}</span><span><span className="sr-only">{ok ? 'Passed: ' : 'Not yet: '}</span>{text}</span></li>;
  return (
    <div className="cols">
      <div>
        <div className="frame"><GraphView graph={graph} label={label || 'Click a road to lay or remove it'}
          onEdge={toggle}
          edge={ei => ({
            cls: !sel.includes(ei) ? '' : (r.bad.includes(ei) ? 'e-bad' : 'e-tree'),
            aria: `Road ${nm(graph, graph.edges[ei][0])} to ${nm(graph, graph.edges[ei][1])}, cost ${graph.edges[ei][2]}, ${sel.includes(ei) ? 'laid' : 'not laid'}`,
          })}
          vertex={i => ({ cls: touched.has(i) ? 'v-tree' : 'v-far' })} /></div>
        <p className="muted small" style={{ marginTop: 8 }}>Click an edge to add it; click it again to remove it. Chosen edges turn solid green; an edge that closes a loop turns red and dotted.</p>
      </div>
      <div>
        {checklist && (
          <div className="panel">
            <h4>Is it a spanning tree?</h4>
            <ul className="checklist" aria-live="polite">
              {row(r.connected && sel.length > 0, sel.length === 0 ? 'Connected: nothing laid yet.' : r.connected ? 'Connected: every vertex can be reached.' : `Connected: not yet (not reached: ${r.missing.map(i => nm(graph, i)).join(', ')}).`)}
              {row(!r.cycle, r.cycle ? 'No loop: there IS a loop (red edge). Remove one road of the loop.' : 'No loop: no circle of roads.')}
              {row(sel.length === n - 1, `Exactly n − 1 = ${n - 1} roads: you have ${sel.length}.`)}
            </ul>
            <div className={`verdict${r.ok ? ' ok' : ''}`} aria-live="polite">{r.ok ? <><b>A spanning tree.</b> Total weight <b>{r.cost}</b>.</> : <>Weight so far: <b>{r.cost}</b></>}</div>
          </div>
        )}
        <p style={{ marginTop: 12 }}><button className="btn sm" onClick={() => change([])}>Clear all</button></p>
        {children}
      </div>
    </div>
  );
}
