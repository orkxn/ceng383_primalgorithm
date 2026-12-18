import { useMemo, useState } from 'react';
import Lab from '../components/Lab.jsx';
import Icon from '../components/Icon.jsx';
import { campus, garden, islands, ties } from '../core/data.js';
import { randomGraph, freeSpot, letter } from '../core/graphlib.js';

const PRESETS = [
  { id: 'campus', label: 'Campus', graph: campus, note: 'The 7-building campus from the course (test graph T1).' },
  { id: 'garden', label: 'Garden', graph: garden, note: '10 vertices, 18 edges.' },
  { id: 'islands', label: 'Disconnected', graph: islands, note: 'Two separate parts: Prim builds one tree per part, a minimum spanning forest.' },
  { id: 'ties', label: 'Equal weights', graph: ties, note: 'Many equal weights: several minimum spanning trees exist, all with the same total. Ties go to the lowest-numbered vertex.' },
];
const copy = g => ({ ...g, pos: g.pos.map(p => p.slice()), edges: g.edges.map(e => e.slice()), names: g.names.slice() });

export default function Visualizer() {
  const [graph, setGraph] = useState(() => copy(campus));
  const [source, setSource] = useState('campus');
  const [size, setSize] = useState(10);
  const [seed, setSeed] = useState(7);
  const [version, setVersion] = useState(0);
  const [from, setFrom] = useState(0), [to, setTo] = useState(1), [w, setW] = useState('5');
  const [msg, setMsg] = useState(null);
  const n = graph.names.length, W = graph.w || 620, H = graph.h || 400;
  const custom = graph.names.every((x, i) => x === letter(i));

  const load = (g, src) => { setGraph(copy(g)); setSource(src); setVersion(v => v + 1); setMsg(null); setFrom(0); setTo(1); };
  const generate = (nn = size, sd = seed) => load(nn > 12 ? randomGraph(nn, sd, { w: 880, h: 560 }) : randomGraph(nn, sd), 'random');
  const edit = (next, text) => { setGraph(next); setSource('custom'); setVersion(v => v + 1); setMsg(text ? { kind: 'good', text } : null); };

  const addVertex = () => {
    if (n >= 26) return setMsg({ kind: 'bad', text: 'At most 26 vertices (A to Z).' });
    const names = custom ? [...graph.names, letter(n)] : [...graph.names, letter(n)];
    edit({ ...graph, names, pos: [...graph.pos, freeSpot(graph.pos, W, H)] }, `Added vertex ${letter(n)}. Connect it with an edge below.`);
  };
  const removeVertex = () => {
    if (n <= 1) return;
    edit({ ...graph, names: graph.names.slice(0, -1), pos: graph.pos.slice(0, -1), edges: graph.edges.filter(([u, v]) => u < n - 1 && v < n - 1) }, `Removed vertex ${graph.names[n - 1]}.`);
  };
  const addEdge = () => {
    const wt = parseInt(w, 10), a = Math.min(from, n - 1), b = Math.min(to, n - 1);
    if (a === b) return setMsg({ kind: 'bad', text: 'An edge needs two different vertices.' });
    if (Number.isNaN(wt)) return setMsg({ kind: 'bad', text: 'The weight must be a whole number.' });
    const i = graph.edges.findIndex(([u, v]) => (u === a && v === b) || (u === b && v === a));
    const edges = i >= 0 ? graph.edges.map((e, j) => (j === i ? [e[0], e[1], wt] : e)) : [...graph.edges, [Math.min(a, b), Math.max(a, b), wt]];
    edit({ ...graph, edges }, i >= 0 ? `Weight of ${graph.names[a]}–${graph.names[b]} is now ${wt}.` : `Added edge ${graph.names[a]}–${graph.names[b]} (weight ${wt}).`);
  };
  const setWeight = (i, val) => {
    const wt = parseInt(val, 10);
    if (Number.isNaN(wt) || wt === graph.edges[i][2]) return;
    edit({ ...graph, edges: graph.edges.map((e, j) => (j === i ? [e[0], e[1], wt] : e)) });
  };
  const note = source === 'random' ? `Random graph: ${size} vertices, seed ${seed}. Same seed, same graph.` : source === 'custom' ? 'Your edited graph.' : PRESETS.find(p => p.id === source)?.note;
  const labKey = useMemo(() => `${version}`, [version]);

  return (
    <div className="container">
      <div className="viz-head">
        <div>
          <h1>Visualizer</h1>
          <p>Run Prim's algorithm on any graph. Step through it, play it, or switch to <b>You choose</b> and make every decision yourself.</p>
        </div>
      </div>

      <div className="viz-bar" role="group" aria-label="Choose a graph">
        <div className="grp">
          <span className="lbl">Graph</span>
          <div className="seg" role="group" aria-label="Presets">
            {PRESETS.map(p => (
              <button key={p.id} className={`seg-btn${source === p.id ? ' on' : ''}`} aria-pressed={source === p.id} onClick={() => load(p.graph, p.id)}>{p.label}</button>
            ))}
          </div>
        </div>
        <span className="sep" aria-hidden="true" />
        <div className="grp">
          <span className="lbl">Random</span>
          <label className="field">Vertices <input type="range" min="5" max="20" value={size} onChange={e => setSize(+e.target.value)} aria-label="Number of vertices" /> <b style={{ minWidth: 20 }}>{size}</b></label>
          <button className={`btn sm${source === 'random' ? ' primary' : ''}`} onClick={() => { const sd = 1 + Math.floor(Math.random() * 9999); setSeed(sd); generate(size, sd); }}>
            <Icon name="shuffle" /> Generate
          </button>
        </div>
      </div>
      <p className="viz-note">{note}</p>

      <Lab key={labKey} graph={graph} label="Graph for Prim's algorithm" showGuide={false} />

      <details className="editor">
        <summary>Edit this graph</summary>
        <div className="body">
          <p className="muted">Add or remove vertices, add edges or change weights. Any whole number works as a weight, including 0 and negative numbers.
            Remove edges to make the graph disconnected and see the forest. The run above restarts after every change.</p>
          <div className="edit-row">
            <button className="btn sm" onClick={addVertex}>Add vertex</button>
            <button className="btn sm" onClick={removeVertex} disabled={n <= 1}>Remove last vertex</button>
            <span className="muted small">{n} vertices, {graph.edges.length} edges</span>
          </div>
          <div className="edit-row">
            <label className="field">From <select value={Math.min(from, n - 1)} onChange={e => setFrom(+e.target.value)}>{graph.names.map((x, i) => <option key={i} value={i}>{x}</option>)}</select></label>
            <label className="field">to <select value={Math.min(to, n - 1)} onChange={e => setTo(+e.target.value)}>{graph.names.map((x, i) => <option key={i} value={i}>{x}</option>)}</select></label>
            <label className="field">weight <input type="number" step="1" value={w} onChange={e => setW(e.target.value)} /></label>
            <button className="btn sm primary" onClick={addEdge}>Add or update edge</button>
          </div>
          {msg && <div className={`fb ${msg.kind}`} role="status">{msg.text}</div>}
          {graph.edges.length ? (
            <table className="edges" style={{ marginTop: 12 }}>
              <thead><tr><th>Edge</th><th>Weight</th><th /></tr></thead>
              <tbody>
                {graph.edges.map(([u, v, wt], i) => (
                  <tr key={`${u}-${v}-${version}`}>
                    <td>{graph.names[u]} – {graph.names[v]}</td>
                    <td><input type="number" step="1" defaultValue={wt} aria-label={`Weight of ${graph.names[u]} to ${graph.names[v]}`}
                      onBlur={e => setWeight(i, e.target.value)} onKeyDown={e => { if (e.key === 'Enter') setWeight(i, e.target.value); }} /></td>
                    <td style={{ textAlign: 'right' }}><button className="btn sm ghost" aria-label={`Delete edge ${graph.names[u]} to ${graph.names[v]}`}
                      onClick={() => edit({ ...graph, edges: graph.edges.filter((_, j) => j !== i) }, `Deleted edge ${graph.names[u]}–${graph.names[v]}.`)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="muted">No edges yet.</p>}
        </div>
      </details>
    </div>
  );
}
