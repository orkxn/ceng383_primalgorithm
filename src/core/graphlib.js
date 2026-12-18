// Small graph helpers for the lessons (not Prim itself). No DOM; testable with Node.
const letter = i => String.fromCharCode(65 + i);
const nm = (g, i) => (g.names && g.names[i]) || letter(i);

function find(p, x) { while (p[x] !== x) { p[x] = p[p[x]]; x = p[x]; } return x; }

// Is the chosen set of edges (indexes) a spanning tree? Gives reasons when it is not.
function checkSpanningTree(g, idxs) {
  const n = g.names.length, p = Array.from({ length: n }, (_, i) => i);
  let cycle = false, joins = 0;
  const bad = [];   // edges that close a loop (in the order given)
  for (const ei of idxs) {
    const [u, v] = g.edges[ei];
    const a = find(p, u), b = find(p, v);
    if (a === b) { cycle = true; bad.push(ei); } else { p[a] = b; joins++; }
  }
  const comps = n - joins;
  const root0 = find(p, 0);
  const missing = [];
  for (let i = 0; i < n; i++) if (find(p, i) !== root0) missing.push(i);
  const ok = !cycle && comps === 1;
  const reasons = [];
  if (idxs.length !== n - 1) reasons.push(`It uses ${idxs.length} road${idxs.length === 1 ? '' : 's'}, but a spanning tree of ${n} vertices uses exactly ${n - 1} (n − 1).`);
  if (cycle) reasons.push('It contains a loop (a cycle): some roads form a circle, so at least one of them is wasted.');
  if (comps > 1) reasons.push(`It does not connect everything: ${missing.map(i => nm(g, i)).join(', ')} cannot be reached from ${nm(g, 0)}.`);
  const cost = idxs.reduce((s, ei) => s + g.edges[ei][2], 0);
  return { ok, cycle, bad, connected: comps === 1, comps, missing, reasons, cost };
}

// How many different spanning trees does the graph have? (brute force, small graphs only)
function countSpanningTrees(g) {
  const n = g.names.length, m = g.edges.length;
  let count = 0;
  function rec(i, chosen, p) {
    if (chosen === n - 1) { count++; return; }
    if (i === m || chosen + (m - i) < n - 1) return;
    const [u, v] = g.edges[i];
    const a = find(p, u), b = find(p, v);
    if (a !== b) { const q = p.slice(); q[a] = b; rec(i + 1, chosen + 1, q); }
    rec(i + 1, chosen, p);
  }
  rec(0, 0, Array.from({ length: n }, (_, i) => i));
  return count;
}

// The WRONG rule from stage 4: "go to the nearest unvisited neighbour of the LAST vertex".
function wrongRule(g, start) {
  const n = g.names.length;
  const adj = Array.from({ length: n }, () => []);
  g.edges.forEach(([u, v, w], ei) => { adj[u].push({ v, w, ei }); adj[v].push({ v: u, w, ei }); });
  const seen = Array(n).fill(false); seen[start] = true;
  let last = start, total = 0, stuck = false;
  const steps = [];
  while (steps.length < n - 1) {
    let best = null;
    for (const a of adj[last]) if (!seen[a.v] && (!best || a.w < best.w || (a.w === best.w && a.v < best.v))) best = a;
    if (!best) { stuck = true; break; }
    seen[best.v] = true; total += best.w;
    steps.push({ from: last, to: best.v, w: best.w, ei: best.ei });
    last = best.v;
  }
  return { steps, total, stuck };
}

function circleLayout(n, w, h) {
  const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 55;
  return Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + 2 * Math.PI * i / Math.max(n, 1);
    return n === 1 ? [cx, cy] : [Math.round(cx + r * 1.15 * Math.cos(a)), Math.round(cy + r * Math.sin(a))];
  });
}

// Kruskal's algorithm, only for the "Prim vs Kruskal" comparison in the guide.
// Edges in order of weight (ties: input order); an edge is kept unless it closes a loop.
function kruskal(g) {
  const n = g.names.length, p = Array.from({ length: n }, (_, i) => i);
  const order = g.edges.map((e, ei) => ei).sort((a, b) => g.edges[a][2] - g.edges[b][2] || a - b);
  const steps = [];
  let weight = 0;
  for (const ei of order) {
    const [u, v, w] = g.edges[ei];
    const a = find(p, u), b = find(p, v);
    if (a === b) { steps.push({ ei, accepted: false }); continue; }
    p[a] = b; weight += w;
    steps.push({ ei, accepted: true });
  }
  return { steps, weight, treeEdges: steps.filter(s => s.accepted).map(s => s.ei) };
}

// Small seeded random generator (mulberry32), so a graph can be regenerated from its seed.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function segmentsCross([a, b], [c, d]) {
  const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
}

// A random, connected, almost planar graph that is pleasant to read:
// vertices on a jittered grid, each joined to its nearest neighbours (no crossing edges),
// then components are joined by their closest pair. Weights 1..maxW.
function randomGraph(n, seed, { w = 760, h = 440, maxW = 20, k = 3 } = {}) {
  const r = rng(seed);
  const cols = Math.max(2, Math.round(Math.sqrt(n * w / h))), rows = Math.ceil(n / cols) + (n > 6 ? 1 : 0);
  const cw = (w - 80) / cols, ch = (h - 80) / rows;
  const cells = Array.from({ length: cols * rows }, (_, i) => i);
  for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
  const pos = cells.slice(0, n).map(c => [
    Math.round(40 + (c % cols + .5 + (r() - .5) * .5) * cw),
    Math.round(40 + (Math.floor(c / cols) + .5 + (r() - .5) * .5) * ch),
  ]);
  const d2 = (a, b) => (pos[a][0] - pos[b][0]) ** 2 + (pos[a][1] - pos[b][1]) ** 2;
  const edges = [], has = new Set();
  const seg = (u, v) => [pos[u], pos[v]];
  const tryAdd = (u, v, force) => {
    const key = u < v ? u + ',' + v : v + ',' + u;
    if (u === v || has.has(key)) return false;
    if (!force && edges.some(([a, b]) => a !== u && a !== v && b !== u && b !== v && segmentsCross(seg(u, v), seg(a, b)))) return false;
    has.add(key); edges.push([Math.min(u, v), Math.max(u, v), 1 + Math.floor(r() * maxW)]);
    return true;
  };
  for (let u = 0; u < n; u++) {
    const near = Array.from({ length: n }, (_, v) => v).filter(v => v !== u).sort((a, b) => d2(u, a) - d2(u, b));
    let added = 0;
    for (const v of near) { if (added >= k) break; if (tryAdd(u, v, false)) added++; if (near.indexOf(v) > k + 3) break; }
  }
  // join components (closest pair first)
  for (;;) {
    const p = Array.from({ length: n }, (_, i) => i);
    edges.forEach(([a, b]) => { p[find(p, a)] = find(p, b); });
    const comp = Array.from({ length: n }, (_, i) => find(p, i));
    if (new Set(comp).size <= 1) break;
    let best = null;
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (comp[a] !== comp[b] && (!best || d2(a, b) < d2(best[0], best[1]))) best = [a, b];
    tryAdd(best[0], best[1], true);
  }
  edges.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  return { names: Array.from({ length: n }, (_, i) => letter(i)), pos, edges, w, h };
}

// A free spot for a new vertex: the grid point farthest from all existing vertices.
function freeSpot(pos, w, h) {
  let best = [w / 2, h / 2], bd = -1;
  for (let x = 50; x <= w - 50; x += 20) for (let y = 50; y <= h - 50; y += 20) {
    const d = pos.length ? Math.min(...pos.map(([a, b]) => (a - x) ** 2 + (b - y) ** 2)) : 1;
    if (d > bd) { bd = d; best = [x, y]; }
  }
  return best;
}

export { checkSpanningTree, countSpanningTrees, wrongRule, circleLayout, kruskal, randomGraph, freeSpot, letter, nm };
