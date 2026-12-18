import { forwardRef } from 'react';

export const TERMS = [
  ['graph', 'Points (vertices) joined by lines (edges).', 1],
  ['vertex', 'A point of a graph, e.g. a town or a building.', 1],
  ['edge', 'A line joining two vertices, e.g. a road or a cable.', 1],
  ['neighbours', 'Two vertices that are joined by an edge.', 1],
  ['degree', 'The number of edges that touch a vertex.', 1],
  ['weight', 'The number written on an edge: its cost.', 2],
  ['cost of a network', 'The sum of the weights of its edges.', 2],
  ['cycle (loop)', 'A path that comes back to where it started without reusing an edge. A tree has none.', 2],
  ['connected', 'Every vertex can be reached from every other one.', 2],
  ['spanning tree', 'A set of edges that connects all vertices, has no cycle, and has exactly n − 1 edges.', 2],
  ['minimum spanning tree (MST)', 'The spanning tree with the smallest total weight.', 3],
  ["Prim's rule", 'Grow one tree from a start vertex; at every step add the cheapest edge that leaves the tree.', 4],
  ['candidate edge', 'An edge with one end inside the tree and one end outside.', 5],
  ['key', 'For an outside vertex: the cost of the cheapest known edge joining it to the tree (∞ if none yet).', 5],
  ['priority queue', 'A waiting line that always hands out the entry with the smallest key first.', 6],
  ['stale entry', 'An old queue entry of a vertex that has since joined the tree (or got a better key). It is skipped when it comes out.', 6],
  ['decrease-key', 'Updating a key inside the queue instead of adding a new entry. An alternative to stale entries.', 6],
];

// A modal dialog (Esc closes it; focus stays inside while open). Shows the words of the stages reached so far.
const Glossary = forwardRef(function Glossary({ stage }, ref) {
  const terms = TERMS.filter(t => t[2] <= stage + 1);
  return (
    <dialog ref={ref} className="glossary" aria-labelledby="glossary-title" onClick={e => { if (e.target === ref.current) ref.current.close(); }}>
      <div className="glossary-head">
        <h2 id="glossary-title">Glossary</h2>
        <button className="btn sm" onClick={() => ref.current.close()}>Close</button>
      </div>
      <div className="gl-body">
        <dl className="defs">
          {terms.map(([t, d, s]) => <div key={t} className="gl-row"><dt>{t}</dt><dd>{d} <span className="muted small">· stage {s}</span></dd></div>)}
        </dl>
        {terms.length < TERMS.length && <p className="muted small">More words appear as you reach later stages.</p>}
      </div>
    </dialog>
  );
});
export default Glossary;
