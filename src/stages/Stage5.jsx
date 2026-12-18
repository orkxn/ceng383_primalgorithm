import { useCallback, useMemo, useState } from 'react';
import Lab from '../components/Lab.jsx';
import Quiz from '../components/Quiz.jsx';
import { Goal, Recap, Check, Callout } from '../components/ui.jsx';
import { campus as g } from '../core/data.js';
import { prim } from '../core/prim.js';
import { nm } from '../core/steps.js';

export default function Stage5({ onDone }) {
  const [finished, setFinished] = useState(false);
  const r = useMemo(() => prim(g.names.length, g.edges), []);
  const onFinish = useCallback(() => setFinished(true), []);
  const tot = r.weight;
  const edgeList = r.treeEdges.map(([a, b, w]) => `${nm(g, a)}–${nm(g, b)} (${w})`).join(', ');
  return (
    <>
      <Goal>
        <li>run Prim on a 7-vertex graph, one step at a time;</li>
        <li>read the <b>keys</b> and know why a vertex gets its key;</li>
        <li>choose the next vertex yourself and justify it;</li>
        <li>see that the <b>start vertex</b> does not change the total cost.</li>
      </Goal>
      <p className="lead">Now run Prim on the <b>campus</b> (7 buildings). First <b>Watch</b> it, one step at a time with the arrow buttons (or <kbd>←</kbd> <kbd>→</kbd>); then switch to <b>You choose</b> and make the decisions yourself.</p>
      <Callout title="The recipe, in three lines.">
        <ol>
          <li>Look at the <b>dashed</b> edges: the ones that leave the tree.</li>
          <li>Take the cheapest one. Its outside end <b>joins the tree</b>.</li>
          <li>For every road of the new vertex, update the <b>keys</b> of the outside vertices (a key is the cheapest known edge to the tree).</li>
        </ol>
      </Callout>
      <Lab graph={g} label="Campus graph, Prim step by step" onFinish={onFinish} />
      <h3>Challenges</h3>
      <ul>
        <li><b>Watch</b> the whole run. At each step, say out loud which edge you expect <i>before</i> pressing Next.</li>
        <li>Switch to <b>You choose</b> and finish with <b>0 wrong picks</b>. Then tick <i>Hide keys</i> and do it again, comparing the dashed amber edges yourself.</li>
        <li>Change <b>Start at</b> to Office and predict the first three vertices. The tree grows in a different order, but what stays the same?</li>
      </ul>
      {finished && (
        <Check>
          <Quiz onDone={onDone} questions={[
            { q: 'What is the <b>total cost</b> of the minimum spanning tree you built (start: Gate)?', hint: 'Add up the weights of the six tree edges in the last picture.',
              options: [
                { text: String(tot), correct: true, why: `The tree edges are ${edgeList}; together ${tot}, using ${r.treeEdges.length} = 7 − 1 edges.` },
                { text: String(tot + 3), why: 'Add up the weights of the six tree edges again.' },
                { text: String(tot - 4), why: 'That would be cheaper than the real minimum; add up the six tree edges again.' },
              ] },
            { q: 'You start Prim at <b>another vertex</b>. What happens to the total cost of the final tree?',
              options: [
                { text: `It stays the same (${tot}): every start leads to a cheapest network`, correct: true, why: 'The order in which edges are added may change, but the total weight of a minimum spanning tree is fixed. Try it with the "Start at" menu.' },
                { text: 'It can be larger, because the start vertex matters', why: 'The start vertex only decides where the tree begins to grow; it does not change the cheapest total.' },
                { text: 'It is the same only when you start at Gate', why: 'Try other start vertices in the menu above: the result is the same.' },
              ] },
            { q: 'You must choose between two outside vertices with keys <b>4</b> and <b>7</b>. Which one does Prim take?',
              options: [
                { text: 'The one with key 4', correct: true, why: 'The smallest key is the cheapest edge leaving the tree.' },
                { text: 'The one with key 7', why: 'Prim wants the cheapest edge, not the most expensive.' },
                { text: 'Whichever is closer on the drawing', why: 'Distance on the drawing means nothing; only the weights count.' },
              ] },
            { q: 'A vertex has key <b>∞</b>. What does that mean?',
              options: [
                { text: 'No edge joins it to the tree yet, so it cannot be added now', correct: true, why: 'Its key can drop later, when a neighbour joins the tree and offers a road.' },
                { text: 'Its edges are infinitely expensive', why: 'No edge costs ∞; the key is ∞ only because we do not know any road to the tree yet.' },
                { text: 'It will never join the tree', why: 'In a connected graph every vertex joins eventually.' },
              ] },
          ]} />
        </Check>
      )}
      <Recap>
        <li>Every step: pick the <b>smallest key</b> among the outside vertices, add it, then <b>update the keys</b> of its neighbours.</li>
        <li>A <b>key</b> = cost of the cheapest edge from the tree to that vertex (∞ if there is none yet).</li>
        <li>The <b>total cost</b> of the MST does not depend on where you start.</li>
      </Recap>
    </>
  );
}
