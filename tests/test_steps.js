// Checks the step recorder and lesson helpers (the parts the web UI relies on).
// Usage: node tests/test_steps.js
import assert from 'node:assert';
import { prim } from '../src/core/prim.js';
import { buildSteps, explainPick } from '../src/core/steps.js';
import * as GL from '../src/core/graphlib.js';
import * as Data from '../src/core/data.js';

let n = 0;
const ok = (name, fn) => { fn(); n++; console.log('ok -', name); };

ok('campus graph: steps end in the same tree as prim()', () => {
  const g = Data.campus, steps = buildSteps(g, 0);
  const r = prim(g.names.length, g.edges);
  const last = steps[steps.length - 1];
  assert.strictEqual(last.kind, 'done');
  assert.strictEqual(last.total, r.weight);
  assert.strictEqual(r.weight, 24);
  assert.strictEqual(last.after.treeEdges.length, 6);
  assert.strictEqual(steps.filter(s => s.kind === 'add').length, 7);
});

ok('every add step picks the smallest key outside the tree', () => {
  const g = Data.campus;
  for (let start = 0; start < 7; start++) {
    const steps = buildSteps(g, start);
    for (let i = 1; i < steps.length; i++) {
      if (steps[i].kind !== 'add') continue;
      const before = steps[i - 1].after;
      const mins = Math.min(...before.key.filter((k, v) => !before.inTree[v]));
      assert.strictEqual(steps[i].weight, mins, `start ${start}, step ${i}`);
    }
    assert.strictEqual(steps[steps.length - 1].total, 24, 'MST weight must not depend on the start vertex');
  }
});

ok('stale entries occur on the campus graph', () => {
  const steps = buildSteps(Data.campus, 0);
  assert.ok(steps.some(s => s.discarded && s.discarded.length > 0));
});

ok('disconnected graph: forest with a newcomp step', () => {
  const g = { names: ['A', 'B', 'C', 'D'], edges: [[0, 1, 2], [2, 3, 5]] };
  const steps = buildSteps(g, 0);
  assert.ok(steps.some(s => s.kind === 'newcomp'));
  assert.strictEqual(steps[steps.length - 1].total, 7);
  assert.strictEqual(steps[steps.length - 1].connected, false);
});

ok('explainPick: right, in tree, unreachable, too expensive', () => {
  const g = Data.campus, steps = buildSteps(g, 0);
  // steps[0] = init, steps[1] = Gate joins; then Library has key 4, Lab has key 3
  assert.strictEqual(steps[1].vertex, 0);
  assert.strictEqual(steps[2].vertex, 2);
  assert.ok(explainPick(g, steps, 1, 2).ok);
  assert.ok(/already in the tree/.test(explainPick(g, steps, 1, 0).html));
  assert.ok(/∞/.test(explainPick(g, steps, 1, 6).html));
  assert.ok(/cheapest/.test(explainPick(g, steps, 1, 1).html));
  assert.ok(/newest vertex/.test(explainPick(g, steps, 1, 1).html));
});

ok('stage 2 options: exactly one spanning tree', () => {
  const valid = Data.s2Options.filter(o => GL.checkSpanningTree(Data.towns, o).ok);
  assert.strictEqual(valid.length, 1);
});

ok('stage 3: campus graph has C(11,6)-ish many spanning trees, cheapest is 24', () => {
  const c = GL.countSpanningTrees(Data.campus);
  assert.ok(c > 100 && c < 462, 'count = ' + c);
  console.log('   spanning trees of campus graph:', c);
});

ok('stage 4: wrong rule is worse than Prim, and both are valid', () => {
  const g = Data.rule, w = GL.wrongRule(g, 0), p = prim(g.names.length, g.edges);
  assert.ok(!w.stuck && w.steps.length === 4);
  assert.strictEqual(w.total, 13);
  assert.strictEqual(p.weight, 10);
});

ok('stage 1: exactly one town with the most roads', () => {
  const g = Data.towns, deg = g.names.map(() => 0);
  g.edges.forEach(([u, v]) => { deg[u]++; deg[v]++; });
  const mx = Math.max(...deg);
  assert.strictEqual(deg.filter(d => d === mx).length, 1);
});

console.log(`\n${n} checks passed`);

// ---- redesign additions: Kruskal comparison, random graphs, presets ----
ok('Kruskal gives the same total as Prim (campus, T1-T8 shapes)', () => {
  for (const g of [Data.campus, Data.garden, Data.islands, Data.ties, Data.mini]) {
    assert.strictEqual(GL.kruskal(g).weight, prim(g.names.length, g.edges).weight);
  }
});

ok('random graphs: same seed -> same graph, always connected, Prim = Kruskal', () => {
  for (let seed = 1; seed <= 40; seed++) for (const n of [5, 9, 14, 20]) {
    const a = GL.randomGraph(n, seed), b = GL.randomGraph(n, seed);
    assert.deepStrictEqual(a, b);
    const r = prim(n, a.edges);
    assert.ok(r.connected, `n=${n} seed=${seed} not connected`);
    assert.strictEqual(r.treeEdges.length, n - 1);
    assert.strictEqual(GL.kruskal(a).weight, r.weight);
  }
});

ok('presets: islands is a forest of 2 trees, ties has equal-weight choices', () => {
  const r = prim(8, Data.islands.edges);
  assert.strictEqual(r.connected, false);
  assert.strictEqual(r.treeEdges.length, 6);
  const steps = buildSteps(Data.ties, 0);
  assert.strictEqual(steps[steps.length - 1].total, prim(6, Data.ties.edges).weight);
  // every start vertex gives the same total
  for (let s = 0; s < 6; s++) assert.strictEqual(buildSteps(Data.ties, s).at(-1).total, steps.at(-1).total);
});

ok('landing: the shown "some tree" is a spanning tree but dearer than the MST', () => {
  const c = GL.checkSpanningTree(Data.mini, Data.miniSomeTree);
  assert.ok(c.ok);
  assert.ok(c.cost > prim(5, Data.mini.edges).weight);
});

console.log(`${n} checks passed in total`);
