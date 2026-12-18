import { useRef, useState } from 'react';
import { MinHeap } from '../core/prim.js';

// A sandbox for the priority queue: push (key, label) pairs, pop the smallest.
// Uses the same MinHeap class as prim().
export default function PQPlay() {
  const heap = useRef(new MinHeap());
  const [items, setItems] = useState([]);
  const [out, setOut] = useState([]);
  const [key, setKey] = useState(5);
  const [label, setLabel] = useState('A');
  const sync = () => setItems(heap.current.snapshot());
  const push = (k, l) => { heap.current.push([k, l]); sync(); };
  const pop = () => { if (!heap.current.size) return; const e = heap.current.pop(); setOut(o => [...o, e]); sync(); };
  const example = () => { heap.current = new MinHeap(); setOut([]); [[7, 'B'], [3, 'A'], [9, 'C'], [3, 'D'], [5, 'B']].forEach(e => heap.current.push(e)); sync(); };
  const reset = () => { heap.current = new MinHeap(); setOut([]); sync(); };
  return (
    <div className="panel pqplay">
      <h4>Try a priority queue <small>(entries are (key, vertex) pairs)</small></h4>
      <div className="edit-row">
        <label className="field">key <input type="number" step="1" value={key} onChange={e => setKey(parseInt(e.target.value, 10) || 0)} /></label>
        <label className="field">vertex <select value={label} onChange={e => setLabel(e.target.value)}>{'ABCDEFG'.split('').map(c => <option key={c}>{c}</option>)}</select></label>
        <button className="btn sm primary" onClick={() => push(key, label)}>Push</button>
        <button className="btn sm" onClick={pop} disabled={!items.length}>Pop the smallest</button>
        <button className="btn linklike" onClick={example}>Load an example</button>
        <button className="btn linklike" onClick={reset}>Clear</button>
      </div>
      <div className="pq" aria-live="polite">
        <span className="muted small" style={{ minWidth: 120 }}>In the queue</span>
        {!items.length && <span className="muted">empty</span>}
        {items.map(([k, l], i) => <span key={i} className={`chip${i === 0 ? ' next' : ''}`}>({k}, {l})</span>)}
      </div>
      <div className="pq"><span className="muted small" style={{ minWidth: 120 }}>Popped, in order</span>{!out.length && <span className="muted">nothing yet</span>}{out.map(([k, l], i) => <span key={i} className="chip out">({k}, {l})</span>)}</div>
      <p className="muted small">Notice: whatever order you push in, entries leave in order of their key. Push (5, B) after (7, B): the vertex B is in the queue twice, and the old entry (7, B) is exactly what Prim calls a <b>stale</b> entry.</p>
    </div>
  );
}
