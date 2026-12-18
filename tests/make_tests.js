// Writes tests/T1.txt ... T10.txt from the assignment's Appendix A.
// Usage: node tests/make_tests.js
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const small = {
  T1: '7 11\n0 1 4\n0 2 3\n1 2 5\n1 3 6\n2 4 7\n3 4 2\n3 5 9\n4 5 8\n4 6 10\n5 6 1\n1 4 11\n',
  T2: '5 7\n0 1 2\n0 2 6\n1 2 3\n1 3 8\n2 3 5\n2 4 7\n3 4 9\n',
  T3: '10 18\n0 1 7\n0 2 4\n0 3 9\n1 3 3\n2 3 6\n1 4 12\n3 4 5\n3 5 8\n2 5 13\n4 6 10\n5 6 2\n4 7 14\n6 7 11\n6 8 15\n5 8 16\n7 9 1\n8 9 17\n6 9 18\n',
  T4: '5 8\n0 1 9\n0 2 5\n0 3 2\n1 3 6\n1 4 5\n2 3 4\n2 4 5\n3 4 4\n',
  T5: '1 0\n',
  T6: '6 6\n0 1 3\n1 2 1\n0 2 2\n3 4 4\n4 5 6\n3 5 5\n',
  T7: '4 5\n0 1 1\n1 2 1\n2 3 1\n3 0 1\n0 2 1\n',
  T8: '4 5\n0 1 -2\n1 2 3\n2 3 -1\n0 3 4\n0 2 0\n',
};

function generated(n, steps, M) {
  const lines = [];
  for (let i = 0; i < n; i++)
    for (const d of steps) {
      const j = i + d;
      if (j < n) lines.push(`${i} ${j} ${((i + 1) * (j + 3)) % M + 1}`);
    }
  return `${n} ${lines.length}\n` + lines.join('\n') + '\n';
}

const files = {
  ...small,
  T9: generated(1000, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 101),
  T10: generated(100000, [1, 7], 1009),
};
for (const [name, body] of Object.entries(files)) {
  fs.writeFileSync(path.join(__dirname, name + '.txt'), body);
  console.log(name, body.split('\n')[0]);
}
