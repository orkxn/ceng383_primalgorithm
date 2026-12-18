// Prim's algorithm core: no UI code, runs in Node (via ../../prim.js) and in the browser.
//
// Comments of the form  //@name  tag the lines of prim() that the web app highlights.
// The app shows prim()'s real source text (without the tags and without the
// event-recording lines), so what the learner reads is the code that runs.

// ---- Binary min-heap of [key, vertex] pairs (ordered by key, then vertex) ----
class MinHeap {
  constructor() { this.a = []; }
  get size() { return this.a.length; }
  _less(i, j) {
    const x = this.a[i], y = this.a[j];
    return x[0] < y[0] || (x[0] === y[0] && x[1] < y[1]);
  }
  push(item) {
    const a = this.a;
    a.push(item);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this._less(i, p)) break;
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
  }
  pop() {
    const a = this.a;
    const top = a[0];
    const last = a.pop();
    if (a.length > 0) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        if (l < a.length && this._less(l, m)) m = l;
        if (r < a.length && this._less(r, m)) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]];
        i = m;
      }
    }
    return top;
  }
  snapshot() { return this.a.map(e => e.slice()).sort((p, q) => p[0] - q[0] || p[1] - q[1]); }
}

// ---- Graph: adjacency lists. edges = [[u, v, w], ...] ----
function buildAdjacency(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v, w] of edges) {
    adj[u].push([v, w]);
    adj[v].push([u, w]);
  }
  return adj;
}

// Prim with a priority queue and stale entries ("lazy deletion").
// Starts at `start`; if the graph is not connected, it then starts a new tree in
// every other component (minimum spanning forest).
// `onEvent` (optional) receives step events so a UI can replay the run:
//   {type:'start', vertex}                          new component starts at vertex
//   {type:'pop', key, vertex, stale, queue}         an entry left the queue
//   {type:'add', vertex, parent, weight}            vertex joined the tree
//   {type:'relax', vertex, key, parent, queue}      key of an outside vertex improved
function prim(n, edges, onEvent, start = 0) {
  const emit = onEvent || (() => {});
  const snap = onEvent ? q => q.snapshot() : () => null; // snapshots only when a UI listens
  const adj = buildAdjacency(n, edges);
  const key = new Array(n).fill(Infinity);   //@init
  const parent = new Array(n).fill(-1);      //@init
  const inTree = new Array(n).fill(false);   //@init
  const treeEdges = [];
  let total = 0;
  let components = 0;
  const order = [start];
  for (let v = 0; v < n; v++) {
    if (v !== start) order.push(v);
  }

  for (const s of order) {
    if (inTree[s]) continue;
    components++;
    emit({ type: 'start', vertex: s });
    key[s] = 0;                              //@key0
    const pq = new MinHeap();
    pq.push([0, s]);                         //@push0
    while (pq.size > 0) {                    //@while
      const [k, u] = pq.pop();               //@pop
      const stale = inTree[u];               //@pop
      emit({ type: 'pop', key: k, vertex: u, stale, queue: snap(pq) });
      if (stale) continue;                   //@stale
      inTree[u] = true;                      //@join
      if (parent[u] !== -1) {                //@edge
        treeEdges.push([parent[u], u, k]);   //@edge
        total += k;                          //@edge
      }
      emit({ type: 'add', vertex: u, parent: parent[u], weight: k });
      for (const [v, w] of adj[u]) {         //@loop
        if (!inTree[v] && w < key[v]) {      //@test
          key[v] = w;                        //@relax
          parent[v] = u;                     //@relax
          pq.push([w, v]);                   //@push
          emit({ type: 'relax', vertex: v, key: w, parent: u, queue: snap(pq) });
        }
      }
    }
  }
  return { weight: total, treeEdges, connected: components <= 1, components, key, parent };
}

// ---- Input parsing (course format: "n m" then m lines "u v w") ----
function parseGraph(text) {
  const t = text.split(/\s+/).filter(Boolean).map(Number);
  if (t.length < 2 || t.some(Number.isNaN)) throw new Error('bad graph file');
  const n = t[0], m = t[1];
  if (t.length < 2 + 3 * m) throw new Error('fewer than m edges in file');
  const edges = [];
  for (let i = 0; i < m; i++) edges.push([t[2 + 3 * i], t[3 + 3 * i], t[4 + 3 * i]]);
  return { n, edges };
}

function formatResult(r) {
  return `weight ${r.weight}  edges ${r.treeEdges.length}  connected ${r.connected ? 'yes' : 'no'}`;
}

export { prim, parseGraph, formatResult, MinHeap };
