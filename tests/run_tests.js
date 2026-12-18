// Runs prim.js (as the instructor would, via the CLI) on T1..T10 and on our own tests.
// Compares with expected output, writes tests/results.txt. Usage: node tests/run_tests.js
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const prim = path.join(__dirname, '..', 'prim.js');
const cases = [
  ['T1', 'weight 24  edges 6  connected yes'],
  ['T2', 'weight 17  edges 4  connected yes'],
  ['T3', 'weight 55  edges 9  connected yes'],
  ['T4', 'weight 15  edges 4  connected yes'],
  ['T5', 'weight 0  edges 0  connected yes'],
  ['T6', 'weight 12  edges 4  connected no'],
  ['T7', 'weight 3  edges 3  connected yes'],
  ['T8', 'weight -3  edges 3  connected yes'],
  ['T9', 'weight 6995  edges 999  connected yes'],
  ['T10', 'weight 26733205  edges 99999  connected yes'],
  // Our own tests (see reason in the comment next to each):
  ['own1', 'weight 7  edges 2  connected yes'],   // parallel edges: must pick the cheaper copy
  ['own2', 'weight 0  edges 0  connected no'],    // no edges, 3 isolated vertices: forest of nothing
];

fs.mkdirSync(__dirname, { recursive: true });
// own1: two vertices... 3 vertices, parallel edges 0-1 (5 and 2), 1-2 (5), 0-2 (9) -> 2 + 5 = 7
fs.writeFileSync(path.join(__dirname, 'own1.txt'), '3 4\n0 1 5\n0 1 2\n1 2 5\n0 2 9\n');
fs.writeFileSync(path.join(__dirname, 'own2.txt'), '3 0\n');

let out = '', fail = 0;
for (const [name, expected] of cases) {
  const t0 = Date.now();
  const got = execFileSync('node', [prim, path.join(__dirname, name + '.txt')]).toString().trim();
  const ms = Date.now() - t0;
  const ok = got === expected;
  if (!ok) fail++;
  out += `${name}: ${got}  [${ok ? 'PASS' : 'FAIL, expected ' + expected}] (${ms} ms)\n`;
}
fs.writeFileSync(path.join(__dirname, 'results.txt'), out);
process.stdout.write(out);
process.exit(fail ? 1 : 0);
