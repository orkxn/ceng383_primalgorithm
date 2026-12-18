// Example graphs used in the lessons. edges: [u, v, weight]
// Stages 1-2: towns and roads (weight = cost to build the road, in million lira)
const towns = {
  names: ['Aksu', 'Bora', 'Ceyhan', 'Dere', 'Elmalı', 'Fethiye'],
  pos: [[80, 90], [250, 190], [100, 310], [420, 70], [420, 320], [560, 200]],
  edges: [[0, 1, 4], [0, 2, 3], [1, 2, 5], [1, 3, 6], [1, 4, 2], [3, 5, 7], [4, 5, 3]],
};
// Stage 2 quiz: three candidate road networks (edge indexes of `towns`)
const s2Options = [
  [0, 1, 2, 3, 5],   // has a loop A-B-C and leaves Elmalı out
  [0, 1, 3, 4, 6],   // a spanning tree
  [0, 1, 4, 6],      // only 4 roads: Dere is left out
];

// Stages 3, 5, 6: the campus (weight = cost of the cable, in thousand lira). This is test graph T1.
const campus = {
  names: ['Gate', 'Library', 'Lab', 'Cafe', 'Dorm', 'Gym', 'Office'],
  pos: [[60, 200], [190, 70], [190, 335], [375, 70], [375, 335], [545, 120], [545, 335]],
  edges: [[0, 1, 4], [0, 2, 3], [1, 2, 5], [1, 3, 6], [2, 4, 7], [3, 4, 2], [3, 5, 9],
          [4, 5, 8], [4, 6, 10], [5, 6, 1], [1, 4, 11]],
};

// Stage 4: a graph where "nearest neighbour of the last vertex" fails
const rule = {
  names: ['A', 'B', 'C', 'D', 'E'],
  pos: [[70, 190], [230, 70], [230, 320], [400, 320], [545, 190]],
  edges: [[0, 1, 2], [0, 2, 3], [1, 2, 6], [2, 3, 1], [3, 4, 4]],
};

// Landing page hero: Prim plays on this "garden" (10 beds joined by possible water pipes)
const garden = {
  names: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'],
  pos: [[66,189], [176,86], [168,287], [299,185], [328,61], [328,308], [455,160], [500,283], [533,66], [611,197]],
  edges: [[0, 1, 7], [0, 2, 9], [1, 2, 11], [1, 3, 4], [2, 3, 8], [1, 4, 13], [3, 4, 2], [2, 5, 12], [3, 5, 6], [3, 6, 10],
          [4, 6, 5], [5, 7, 3], [6, 7, 14], [4, 8, 15], [6, 8, 1], [6, 9, 16], [7, 9, 17], [8, 9, 18]],
  w: 672, h: 361,
};

// Landing page: graph / a spanning tree / the MST
const mini = {
  names: ['A', 'B', 'C', 'D', 'E'],
  pos: [[60, 130], [170, 52], [170, 218], [305, 80], [360, 202]],
  edges: [[0, 1, 3], [0, 2, 4], [1, 2, 2], [1, 3, 5], [2, 3, 6], [2, 4, 7], [3, 4, 1]],
  w: 420, h: 270,
};
const miniSomeTree = [0, 3, 4, 5];   // A–B, B–D, C–D, C–E: a spanning tree, but not the cheapest

// Visualizer presets for the edge cases
const islands = {   // not connected: Prim builds a minimum spanning forest
  names: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
  pos: [[90, 120], [230, 70], [200, 250], [80, 340], [470, 110], [620, 90], [560, 290], [700, 330]],
  edges: [[0, 1, 4], [0, 2, 3], [1, 2, 6], [2, 3, 5], [0, 3, 8], [4, 5, 2], [4, 6, 7], [5, 6, 4], [5, 7, 9], [6, 7, 1]],
  w: 780, h: 420,
};
const ties = {      // many equal weights: several minimum spanning trees with the same total
  names: ['A', 'B', 'C', 'D', 'E', 'F'],
  pos: [[110, 110], [330, 70], [560, 120], [110, 320], [330, 360], [560, 310]],
  edges: [[0, 1, 2], [1, 2, 2], [0, 3, 2], [1, 4, 1], [2, 5, 2], [3, 4, 2], [4, 5, 2], [0, 4, 3], [1, 5, 3]],
  w: 680, h: 430,
};

export { towns, s2Options, campus, rule, garden, mini, miniSomeTree, islands, ties };
