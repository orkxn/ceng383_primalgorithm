// Step recorder: turns the events of prim.js into teaching steps.
// No DOM here, so it can be tested with Node (tests/test_steps.js).
// Nothing is computed twice: every key, queue and tree edge comes from Prim.prim.
import { prim } from './prim.js';


// graph = { names: [...], edges: [[u, v, w], ...] }
// Returns steps[]; steps[i].after is the full state after step i:
//   { key[], parent[], inTree[], queue[[key, v], ...], treeEdges[edge indexes] }
// kinds: 'init' | 'add' | 'newcomp' | 'done'
function buildSteps(graph, start) {
  const n = graph.names.length, edges = graph.edges;
  const adj = Array.from({ length: n }, () => []);
  edges.forEach(([u, v, w], ei) => { adj[u].push({ v, w, ei }); adj[v].push({ v: u, w, ei }); });

  const events = [];
  const result = prim(n, edges, e => events.push(e), start);

  const key = Array(n).fill(Infinity), parent = Array(n).fill(-1), inTree = Array(n).fill(false);
  let queue = [];
  const treeEdges = [];
  const snap = () => ({
    key: key.slice(), parent: parent.slice(), inTree: inTree.slice(),
    queue: queue.map(q => q.slice()), treeEdges: treeEdges.slice(),
  });

  const steps = [];
  let cur = null, discarded = [], popped = null;
  const flush = () => { if (cur) { cur.after = snap(); steps.push(cur); cur = null; } };

  for (const e of events) {
    if (e.type === 'start') {
      flush();
      const leftover = discarded; discarded = [];
      key[e.vertex] = 0;
      queue = [[0, e.vertex]];
      steps.push({ kind: steps.length ? 'newcomp' : 'init', vertex: e.vertex, discarded: leftover, after: snap() });
    } else if (e.type === 'pop') {
      flush();
      queue = e.queue;
      if (e.stale) discarded.push([e.key, e.vertex]); else popped = [e.key, e.vertex];
    } else if (e.type === 'add') {
      inTree[e.vertex] = true;
      let ei = -1;
      if (e.parent >= 0) {
        ei = adj[e.parent].find(a => a.v === e.vertex && a.w === e.weight).ei;
        treeEdges.push(ei);
      }
      // What does the loop over u's roads decide for each neighbour? (same order as prim.js)
      const k2 = key.slice(), neighbors = [];
      for (const a of adj[e.vertex]) {
        if (inTree[a.v]) neighbors.push({ v: a.v, w: a.w, ei: a.ei, res: 'tree' });
        else if (a.w < k2[a.v]) { neighbors.push({ v: a.v, w: a.w, ei: a.ei, res: 'better', old: k2[a.v] }); k2[a.v] = a.w; }
        else neighbors.push({ v: a.v, w: a.w, ei: a.ei, res: 'worse', cur: k2[a.v] });
      }
      cur = { kind: 'add', vertex: e.vertex, parent: e.parent, weight: e.weight, edge: ei,
              discarded, popped, neighbors, relaxed: [] };
      discarded = [];
    } else if (e.type === 'relax') {
      key[e.vertex] = e.key; parent[e.vertex] = e.parent; queue = e.queue;
      cur.relaxed.push({ v: e.vertex, key: e.key, parent: e.parent });
    }
  }
  flush();
  steps.push({ kind: 'done', discarded, after: snap(), total: result.weight, connected: result.connected });
  steps.forEach((s, i) => { s.index = i; });
  return steps;
}

const letter = i => String.fromCharCode(65 + i);
const nm = (g, i) => (g.names && g.names[i]) || letter(i);

// The learner (in "You choose" mode) clicked vertex v while steps[idx] is shown.
// The right answer is steps[idx + 1].vertex. Returns { ok, tie, html }.
function explainPick(graph, steps, idx, v) {
  const st = steps[idx].after, target = steps[idx + 1].vertex;
  const N = i => `<b>${nm(graph, i)}</b>`;
  if (v === target) return { ok: true };
  if (st.inTree[v]) {
    return { ok: false, html: `${N(v)} is already in the tree. Pick a vertex that is still <i>outside</i> the tree.` };
  }
  if (st.key[v] === Infinity) {
    return { ok: false, html: `${N(v)} has no road to the tree yet (its key is ∞), so it cannot be added now. ` +
      `Prim only adds a vertex that is joined to the tree by an edge leaving the tree.` };
  }
  const kv = st.key[v], kt = st.key[target];
  if (kv === kt) {
    return { ok: false, tie: true, html: `${N(v)} costs ${kv}, the same as ${N(target)}: a tie, so ${N(v)} would also give a cheapest tree. ` +
      `To keep this walkthrough in step with the program, which breaks ties by the lowest vertex number, pick ${N(target)}.` };
  }
  let html = `${N(v)} can be reached for ${kv} (from ${N(st.parent[v])}), but ${N(target)} can be reached for only ${kt} ` +
    `(from ${N(st.parent[target])}). Prim always adds the <b>cheapest</b> edge leaving the tree.`;
  const last = steps[idx];
  if (last.kind === 'add' && st.parent[v] === last.vertex) {
    html += ` It looks like you only compared the roads of the newest vertex ${N(last.vertex)}. ` +
      `Prim compares <i>every</i> road that leaves the whole tree. That is the wrong rule from stage 4.`;
  }
  return { ok: false, html };
}

export { buildSteps, explainPick, nm, letter };
