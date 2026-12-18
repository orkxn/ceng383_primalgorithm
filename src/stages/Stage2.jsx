import { useState } from 'react';
import GraphView from '../components/GraphView.jsx';
import Quiz, { Html } from '../components/Quiz.jsx';
import TreeBuilder from '../components/TreeBuilder.jsx';
import { Goal, Recap, Check, Think, Callout } from '../components/ui.jsx';
import { towns as g, s2Options } from '../core/data.js';
import { checkSpanningTree } from '../core/graphlib.js';
import { nm } from '../core/steps.js';

export default function Stage2({ onDone }) {
  const [fb, setFb] = useState(null);
  const [solved, setSolved] = useState(false);

  const choose = oi => {
    const opt = s2Options[oi], r = checkSpanningTree(g, opt);
    if (r.ok) {
      setSolved(true);
      setFb({ kind: 'good', html: `<b>Network ${oi + 1} is a spanning tree.</b> It connects all 6 towns, has no loop and uses exactly 5 roads. Its cost is <b>${r.cost}</b> (${opt.map(e => g.edges[e][2]).join(' + ')}).` });
    } else {
      setFb({ kind: 'bad', html: `<b>Network ${oi + 1} is not a spanning tree.</b><ul>${r.reasons.map(x => `<li>${x}</li>`).join('')}</ul>Look at the other networks.` });
    }
  };

  return (
    <>
      <Goal>
        <li>read the <b>weight</b> of an edge and compute the <b>cost</b> of a network;</li>
        <li>tell whether a set of roads is a <b>spanning tree</b> using three simple tests;</li>
        <li>say how many edges a spanning tree of <i>n</i> vertices has.</li>
      </Goal>
      <p className="lead">Building a road is not free. Now every road has a <b>cost</b> (in million lira), written on the edge. A number on an edge is called its <b>weight</b>.
        The <b>cost of a network</b> is the sum of the weights of its roads.</p>
      <div className="cols">
        <GraphView graph={g} label="Six towns with the cost of each road" />
        <div>
          <p>The region wants to build a <b>network</b>: a set of roads so that you can travel from <i>any</i> town to <i>any other</i>, possibly through other towns.
            Building more roads than needed wastes money, so we want exactly enough.</p>
          <p><b>Example:</b> the roads Aksu–Ceyhan (3) and Aksu–Bora (4) together cost 3 + 4 = <b>7</b>.</p>
        </div>
      </div>

      <Callout title="Spanning tree.">
        A set of roads (edges) that passes <b>three tests</b>:
        <ol>
          <li><b>Connected</b>: every town can be reached from every other.</li>
          <li><b>No loop</b> (no <i>cycle</i>): you cannot walk around in a circle. A loop wastes a road.</li>
          <li>Then it automatically has <b>exactly n − 1 edges</b> for n vertices. Here: 6 towns → 5 roads.</li>
        </ol>
      </Callout>

      <h3>Play with the three tests</h3>
      <p>Lay some roads and watch the checklist. Try to: (a) make a loop on purpose, (b) connect every town with 5 roads, (c) see what happens with only 4 roads.</p>
      <TreeBuilder graph={g} />
      <Think q="Why exactly n − 1 roads? Why not n?">
        Start with one town. Every new road that brings in a <i>new</i> town adds one town and one road, so towns − roads stays 1. After all n towns are in, you used n − 1 roads.
        A n-th road would connect two towns that are already connected: it closes a loop.
      </Think>

      <Check>
        <p><b>Part 1.</b> Which of these three networks (solid green edges) is a spanning tree? Use the three tests.</p>
        <div className="optgrid">
          {s2Options.map((opt, oi) => {
            const set = new Set(opt);
            return (
              <div className="card" key={oi}>
                <b>Network {oi + 1}</b>
                <GraphView graph={g} label={`Network ${oi + 1}: roads ${opt.map(e => nm(g, g.edges[e][0]) + '–' + nm(g, g.edges[e][1])).join(', ')}`}
                  edge={ei => ({ cls: set.has(ei) ? 'e-tree' : 'e-faint' })} vertex={() => ({ cls: 'v-far' })} />
                <button className="btn" onClick={() => choose(oi)}>Network {oi + 1} is a spanning tree</button>
              </div>
            );
          })}
        </div>
        {fb && <Html as="div" className={`fb ${fb.kind}`} role="status" html={fb.html} />}
        {solved && (
          <Quiz title="Part 2" onDone={onDone} questions={[
            { q: 'A region has <b>10 towns</b>. How many roads does a spanning tree of it have?', hint: 'A tree has one road fewer than towns.',
              options: [
                { text: '9', correct: true, why: 'A spanning tree of n vertices has n − 1 edges: 10 − 1 = 9.' },
                { text: '10', why: 'With 10 roads on 10 towns there would be a loop. A tree has one road fewer than towns.' },
                { text: '11', why: 'Far too many: extra roads only create loops.' },
              ] },
            { q: 'You take a spanning tree and add <b>one more</b> road between two towns. What happens?',
              options: [
                { text: 'It now has a cycle: there are two different ways to get between those two towns', correct: true, why: 'Those two towns were already connected through the tree; the new road closes a loop.' },
                { text: 'It is still a spanning tree', why: 'It would have n edges, not n − 1, so a loop must have appeared.' },
                { text: 'Some town becomes unreachable', why: 'Adding a road never disconnects anything.' },
              ] },
            { q: 'You remove <b>one road</b> from a spanning tree. What happens?',
              options: [
                { text: 'Some towns can no longer reach each other', correct: true, why: 'A tree has no spare roads: every road is the only connection between the two parts it joins.' },
                { text: 'It is still a spanning tree, just cheaper', why: 'It would have only n − 2 roads; some town would be cut off.' },
              ] },
          ]} />
        )}
      </Check>
      <Recap>
        <li><b>Weight</b> = number on an edge; <b>cost of a network</b> = sum of its weights.</li>
        <li><b>Spanning tree</b> = connected, no loop, exactly n − 1 edges.</li>
        <li>Different spanning trees of the same graph usually have <b>different costs</b>. That is the next stage's problem.</li>
      </Recap>
    </>
  );
}
