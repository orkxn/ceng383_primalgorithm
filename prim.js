// Command-line test mode for the Prim core.
//   node prim.js graph.txt        (or: node prim.js < graph.txt)
// Prints one line:  weight <total>  edges <count>  connected <yes|no>
import fs from 'node:fs';
import { prim, parseGraph, formatResult } from './src/core/prim.js';

const file = process.argv[2];
const { n, edges } = parseGraph(fs.readFileSync(file ? file : 0, 'utf8'));
console.log(formatResult(prim(n, edges)));
