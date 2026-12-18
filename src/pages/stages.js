import Stage1 from '../stages/Stage1.jsx';
import Stage2 from '../stages/Stage2.jsx';
import Stage3 from '../stages/Stage3.jsx';
import Stage4 from '../stages/Stage4.jsx';
import Stage5 from '../stages/Stage5.jsx';
import Stage6 from '../stages/Stage6.jsx';

// The six stages of the course, in the required order.
export const STAGES = [
  { title: 'Graphs', blurb: 'Points, lines, and why they model roads, cables and networks.', C: Stage1 },
  { title: 'Weights and spanning trees', blurb: 'Costs on edges, and the three tests every spanning tree passes.', C: Stage2 },
  { title: 'The MST problem', blurb: 'Find the cheapest network by hand, and see why guessing fails.', C: Stage3 },
  { title: "Prim's idea", blurb: 'One rule, a tempting wrong rule, and why the right one works.', C: Stage4 },
  { title: 'Prim step by step', blurb: 'Run Prim on a 7-vertex graph, then make every choice yourself.', C: Stage5 },
  { title: 'From idea to program', blurb: 'Priority queues, stale entries, running time, and the real code.', C: Stage6 },
];
