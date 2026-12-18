import { useMemo, useState } from 'react';
import GraphView from '../components/GraphView.jsx';
import Icon from '../components/Icon.jsx';
import { campus, mini } from '../core/data.js';
import { kruskal } from '../core/graphlib.js';
import { buildSteps, nm } from '../core/steps.js';

const SECTIONS = [
  ['mst', 'Minimum spanning trees'],
  ['prim', "What is Prim's algorithm?"],
  ['how', 'How it works'],
  ['example', 'Step-by-step example'],
  ['complexity', 'Time and space'],
  ['applications', 'Applications'],
  ['kruskal', "Prim vs Kruskal"],
];

// Prim and Kruskal add the same edges in a different order: a slider shows both side by side.
function CompareOrder({ g }) {
  const primOrder = useMemo(() => buildSteps(g, 0).filter(s => s.kind === 'add' && s.parent >= 0).map(s => s.edge), [g]);
  const kr = useMemo(() => kruskal(g), [g]);
  const krOrder = kr.treeEdges;
  const [k, setK] = useState(3);
  const total = primOrder.length;
  const view = (order, title, sub) => {
    const on = new Set(order.slice(0, k));
    const inV = new Set(); order.slice(0, k).forEach(ei => { inV.add(g.edges[ei][0]); inV.add(g.edges[ei][1]); });
    const w = order.slice(0, k).reduce((a, ei) => a + g.edges[ei][2], 0);
    return (
      <figure>
        <div className="frame"><GraphView graph={g} label={`${title} after ${k} edges`}
          edge={ei => ({ cls: on.has(ei) ? 'e-tree' + (order[k - 1] === ei ? ' e-new' : '') : 'e-faint' })}
          vertex={i => ({ cls: inV.has(i) ? 'v-tree' : 'v-far' })} /></div>
        <figcaption style={{ textAlign: 'left' }}><b style={{ color: 'var(--text)' }}>{title}</b> · weight {w}<br />{sub}</figcaption>
      </figure>
    );
  };
  return (
    <>
      <div className="compare-ctl">
        <label htmlFor="cmp">Edges added</label>
        <input id="cmp" type="range" min="0" max={total} value={k} onChange={e => setK(+e.target.value)} />
        <b>{k} / {total}</b>
      </div>
      <div className="cols">
        {view(primOrder, "Prim", 'One tree grows from Gate; every new edge touches it.')}
        {view(krOrder, 'Kruskal', 'Cheapest edges first, anywhere; separate pieces merge.')}
      </div>
      <p className="muted small" style={{ marginTop: 10 }}>Both end with the same total weight ({kr.weight}). Kruskal skipped {kr.steps.filter(s => !s.accepted && kr.steps.indexOf(s) < kr.steps.findIndex(x => x.ei === krOrder[krOrder.length - 1])).length} edge(s) that would have closed a loop.</p>
    </>
  );
}

export default function Guide() {
  const steps = useMemo(() => buildSteps(campus, 0), []);
  const adds = steps.filter(s => s.kind === 'add');
  let running = 0;
  const mstSet = useMemo(() => new Set(kruskal(mini).treeEdges), []);

  return (
    <div className="container guide-wrap">
      <nav className="toc" aria-label="On this page">
        <div className="label">On this page</div>
        {SECTIONS.map(([id, t]) => <a key={id} href={`#/guide/${id}`} onClick={e => { e.preventDefault(); document.getElementById(id).scrollIntoView({ behavior: 'smooth' }); }}>{t}</a>)}
      </nav>
      <article className="article">
        <header>
          <h1>Guide</h1>
          <p>The reference for this course: definitions, the algorithm, its cost, where it is used, and how it compares with Kruskal's algorithm.</p>
        </header>

        <section id="mst">
          <h2>Minimum spanning trees</h2>
          <p>A <b>graph</b> is a set of vertices joined by edges; in a <b>weighted</b> graph every edge has a number, its weight (a cost, a length, a price).
            A <b>spanning tree</b> keeps just enough edges to connect every vertex and has no cycle. A <b>minimum spanning tree (MST)</b> is a spanning tree whose total weight is as small as possible.</p>
          <div className="cols" style={{ alignItems: 'center' }}>
            <div className="frame"><GraphView graph={mini} label="A graph and its minimum spanning tree" edge={ei => ({ cls: mstSet.has(ei) ? 'e-tree' : 'e-faint' })} vertex={() => ({ cls: 'v-tree' })} /></div>
            <ul className="muted">
              <li>A spanning tree of <b>n</b> vertices always has exactly <b>n − 1</b> edges.</li>
              <li>A graph can have many minimum spanning trees, but they all have the same total weight. If all weights are different, the MST is unique.</li>
              <li>Only connected graphs have spanning trees. A disconnected graph has a minimum spanning <b>forest</b>: one tree per part.</li>
            </ul>
          </div>
        </section>

        <section id="prim">
          <h2>What is Prim's algorithm?</h2>
          <p>Prim's algorithm builds a minimum spanning tree by <b>growing a single tree</b> from any start vertex. At every step it adds the <b>cheapest edge that leaves the tree</b>,
            that is, an edge with one end inside the tree and one end outside. After n − 1 steps every vertex is inside.</p>
          <p>It was first described by Vojtěch Jarník in 1930, rediscovered by Robert C. Prim in 1957 and by Edsger Dijkstra in 1959, which is why it is sometimes called the Jarník–Prim algorithm.</p>
          <div className="facts">
            <div><b>Greedy</b><span>Each step takes the best choice available now and never undoes it.</span></div>
            <div><b>Always correct</b><span>The cheapest edge across any split of the vertices is always safe to use (the cut property).</span></div>
            <div><b>Fast</b><span>With a priority queue it handles a graph with 200,000 edges in about half a second.</span></div>
          </div>
        </section>

        <section id="how">
          <h2>How it works</h2>
          <ol>
            <li>Give every vertex a <b>key</b> of ∞ (the cheapest known edge joining it to the tree) and the start vertex key 0. Put (0, start) in a priority queue.</li>
            <li>Take the entry with the <b>smallest key</b> out of the queue. If its vertex is already in the tree, the entry is <b>stale</b>: skip it. Otherwise the vertex joins the tree with the edge that gave it its key.</li>
            <li>For every edge (u, v, w) of the new vertex u: if v is outside the tree and w is smaller than v's key, set key[v] = w, remember u as v's parent, and push (w, v).</li>
            <li>Repeat until the queue is empty.</li>
          </ol>
          <pre className="codeblock">{`prim(graph, start):
  key[v] = ∞ for every v;  key[start] = 0
  pq = { (0, start) }
  while pq is not empty:
    (k, u) = pq.popMin()
    if inTree[u]: continue            `}<span className="c"># stale entry</span>{`
    inTree[u] = true                  `}<span className="c"># edge (parent[u], u) joins the tree</span>{`
    for each edge (u, v, w):
      if not inTree[v] and w < key[v]:
        key[v] = w;  parent[v] = u
        pq.push((w, v))`}</pre>
          <p>This is pseudocode. The real implementation, the one every picture on this site is computed from, is shown line by line in the <a href="#/visualizer">visualizer</a>.</p>
        </section>

        <section id="example">
          <h2>Step-by-step example</h2>
          <p>Prim on the campus graph from the course, starting at Gate. Each row is one step: the cheapest edge leaving the tree at that moment.</p>
          <table className="table">
            <thead><tr><th>Step</th><th>Vertex added</th><th>Through edge</th><th className="num">Weight</th><th className="num">Total so far</th></tr></thead>
            <tbody>
              {adds.map((s, i) => {
                if (s.parent >= 0) running += s.weight;
                return (
                  <tr key={i}>
                    <td className="num">{i + 1}</td>
                    <td>{nm(campus, s.vertex)}</td>
                    <td>{s.parent >= 0 ? `${nm(campus, s.parent)}–${nm(campus, s.vertex)}` : 'start vertex'}</td>
                    <td className="num">{s.parent >= 0 ? s.weight : '—'}</td>
                    <td className="num">{running}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p><a className="btn" href="#/learn/5">Run this example interactively <Icon name="arrow" /></a></p>
        </section>

        <section id="complexity">
          <h2>Time and space</h2>
          <p>For a graph with <b>n</b> vertices and <b>m</b> edges, the cost depends on how the cheapest edge leaving the tree is found.</p>
          <table className="table">
            <thead><tr><th>Implementation</th><th>Time</th><th>Good for</th></tr></thead>
            <tbody>
              <tr><td>Array of keys, scan for the minimum</td><td className="num">O(n²)</td><td>Dense graphs (m close to n²)</td></tr>
              <tr className="hl"><td>Binary heap with stale entries (this site)</td><td className="num">O(m log m) = O(m log n)</td><td>Sparse graphs; simple to write</td></tr>
              <tr><td>Binary heap with decrease-key</td><td className="num">O(m log n)</td><td>Sparse graphs; queue holds at most n entries</td></tr>
              <tr><td>Fibonacci heap</td><td className="num">O(m + n log n)</td><td>Theory; large constant factors in practice</td></tr>
            </tbody>
          </table>
          <p><b>Space:</b> O(n + m) for the adjacency lists, the keys and the queue (with stale entries the queue holds at most about 2m entries).</p>
          <p><b>Why O(m log m)?</b> Each edge can push at most one entry from each end, so there are at most 2m pushes and 2m pops, each costing O(log m). Since m &lt; n², log m &lt; 2 log n.</p>
        </section>

        <section id="applications">
          <h2>Applications</h2>
          <ul>
            <li><b>Network design.</b> The cheapest way to connect buildings with cables, towns with roads, houses with water or gas pipes.</li>
            <li><b>Electronic circuits.</b> Wiring pins that must be connected with the least total wire.</li>
            <li><b>Clustering.</b> Build the MST of data points, then remove the k − 1 heaviest edges: the k remaining pieces are clusters (single-linkage clustering).</li>
            <li><b>Approximation.</b> For the travelling salesperson problem with distances that obey the triangle inequality, walking around the MST gives a tour at most twice the optimum.</li>
            <li><b>Image analysis.</b> Pixels as vertices and colour differences as weights: MST-based methods split an image into regions.</li>
          </ul>
        </section>

        <section id="kruskal">
          <h2>Prim vs Kruskal</h2>
          <p>Kruskal's algorithm also finds a minimum spanning tree, but it looks at edges in a different order. Drag the slider to compare the first edges each one picks on the campus graph.</p>
          <CompareOrder g={campus} />
          <table className="table" style={{ marginTop: 20 }}>
            <thead><tr><th /><th>Prim</th><th>Kruskal</th></tr></thead>
            <tbody>
              <tr><td>Idea</td><td>Grow one tree; add the cheapest edge leaving it</td><td>Sort all edges; add each one unless it closes a loop</td></tr>
              <tr><td>During the run</td><td>Always one connected tree</td><td>A forest of pieces that merge</td></tr>
              <tr><td>Main data structure</td><td>Priority queue</td><td>Sorting + union–find</td></tr>
              <tr><td>Time</td><td>O(m log n) with a binary heap; O(n²) with an array</td><td>O(m log m) for sorting</td></tr>
              <tr><td>Works best on</td><td>Dense graphs (array version), adjacency lists</td><td>Sparse graphs, edge lists</td></tr>
              <tr><td>Result</td><td colSpan="2">A minimum spanning tree with the same total weight</td></tr>
            </tbody>
          </table>
        </section>
      </article>
    </div>
  );
}
