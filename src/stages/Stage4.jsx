import { useMemo, useState } from 'react';
import Quiz, { Html } from '../components/Quiz.jsx';
import Walker from '../components/Walker.jsx';
import PickEdge from '../components/PickEdge.jsx';
import { Goal, Recap, Check, Callout, Think } from '../components/ui.jsx';
import { rule as g } from '../core/data.js';
import { wrongRule } from '../core/graphlib.js';
import { buildSteps, nm } from '../core/steps.js';

export default function Stage4({ onDone }) {
  const B = i => `<b>${nm(g, i)}</b>`;
  const wrong = useMemo(() => wrongRule(g, 0), []);
  const wseq = useMemo(() => wrong.steps.map(s => ({ ei: s.ei, to: s.to, w: s.w,
    text: `The newest vertex is ${B(s.from)}. Its nearest unvisited neighbour is ${B(s.to)} (cost ${s.w}), so go there.` })), [wrong]);
  const { pseq, primTotal } = useMemo(() => {
    const inTree = [0], seq = [];
    buildSteps(g, 0).filter(s => s.kind === 'add' && s.parent >= 0).forEach(s => {
      seq.push({ ei: s.edge, to: s.vertex, w: s.weight,
        text: `The tree is {${inTree.map(i => nm(g, i)).join(', ')}}. The cheapest edge <i>leaving the whole tree</i> is ${B(s.parent)}–${B(s.vertex)} (cost ${s.weight}). Add ${B(s.vertex)}.` });
      inTree.push(s.vertex);
    });
    return { pseq: seq, primTotal: seq.reduce((a, s) => a + s.w, 0) };
  }, []);
  const [picked, setPicked] = useState(false);
  const [ended, setEnded] = useState(0);
  const bothEnded = ended >= 2;

  return (
    <>
      <Goal>
        <li>state <b>Prim's rule</b> in one sentence;</li>
        <li>run it by hand on a small graph;</li>
        <li>explain why a tempting <b>wrong rule</b> fails;</li>
        <li>explain, in plain words, <b>why Prim's tree is the cheapest</b>.</li>
      </Goal>
      <p className="lead">We want a method that <i>builds</i> a cheapest network. A natural idea: <b>start at one town and grow a single connected tree</b>, adding one road at a time until all towns are in,
        like a puddle that spreads. The only question is: <b>which road to add next?</b></p>
      <div className="cols">
        <div className="card"><h3 style={{ marginTop: 0 }}>A tempting rule (wrong!)</h3>
          <p><b>"From the town you just reached, take the cheapest road to a new town."</b> Like a traveller who always goes to the nearest next town.</p></div>
        <div className="card"><h3 style={{ marginTop: 0 }}>Prim's rule</h3>
          <p><b>"Look at <i>all</i> roads that leave the tree you have built so far (one end inside, one end outside). Add the cheapest one."</b></p></div>
      </div>
      <Callout title="Spot the difference.">The wrong rule looks only at the roads of the <i>newest</i> town. Prim looks at the roads of <i>every</i> town already in the tree.</Callout>

      <h3>1. Be Prim: pick the edge yourself</h3>
      <p>Start at A. The tree is just A. The dashed amber edges are the ones that <b>leave the tree</b>. Click the one Prim adds. Repeat until all towns are in.</p>
      <PickEdge graph={g} onDone={() => setPicked(true)} />

      {picked && (
        <>
          <h3>2. Now compare the two rules on the same graph (start at A)</h3>
          <p>Press Next on each side until it finishes, and watch where they differ.</p>
          <div className="cols">
            <Walker graph={g} seq={wseq} startV={0} title="Wrong rule: nearest neighbour of the newest vertex" onEnd={() => setEnded(e => e + 1)} />
            <Walker graph={g} seq={pseq} startV={0} title="Prim's rule: cheapest edge leaving the tree" onEnd={() => setEnded(e => e + 1)} />
          </div>
        </>
      )}

      {bothEnded && (
        <>
          <Callout kind="warn" title="Compare.">
            The wrong rule built a spanning tree of cost <b>{wrong.total}</b>; Prim's rule built one of cost <b>{primTotal}</b>.
            At the second step the wrong rule only looked at roads of the newest vertex <b>B</b> and took <b>B–C</b> (cost 6). Prim looked at every road leaving {'{A, B}'} and found <b>A–C</b> (cost 3), which is much cheaper.
          </Callout>
          <h3>3. Why does Prim's rule give the cheapest network?</h3>
          <Callout title="The key idea.">
            At any moment, split the towns into <b>inside the tree</b> and <b>outside</b>. Any complete network must contain at least one road that crosses between the two groups
            (otherwise the outside towns could not be reached). Suppose a final network used a <i>more expensive</i> crossing road than the cheapest crossing road.
            Swap them: the network is still connected, still has no loop, and is <b>not more expensive</b>. So the cheapest crossing road can always be used safely. Prim repeats this at every step.
          </Callout>
          <Think q="Example: the tree is {A, B}. The roads that cross are A–C (3) and B–C (6). Why can't a cheapest network avoid using one of them?">
            Town C (and D, E) are outside. The only roads from {'{A, B}'} to the rest are A–C and B–C. Without one of them the outside towns cannot be reached.
            If a network used B–C (6), replace it by A–C (3): still connected, cheaper or equal.
          </Think>

          <Check>
            <Quiz onDone={onDone} questions={[
              { q: 'Why does "go to the cheapest neighbour of the last town" fail?', hint: 'Which roads does it ignore?',
                options: [
                  { text: 'It ignores roads that leave older vertices of the tree, and one of those may be cheaper', correct: true, why: 'Prim compares <i>all</i> edges between the tree and the outside, not only those of the newest vertex.' },
                  { text: 'It never reaches all the towns', why: `Here it did reach all of them; the problem is its cost (${wrong.total} versus ${primTotal}). On other graphs it can also get stuck.` },
                  { text: 'It uses too many roads', why: `Both trees have exactly n − 1 = ${g.names.length - 1} roads. The difference is which roads.` },
                ] },
              { q: "In every step of Prim's algorithm, which edge is added?",
                options: [
                  { text: 'The cheapest edge with exactly one end inside the tree', correct: true, why: 'The other end is outside, so the tree grows by one vertex and no loop can appear.' },
                  { text: 'The cheapest edge of the whole graph that is not used yet', why: "That could have both ends in the tree (a loop) or be far from the tree. (A different algorithm, Kruskal's, uses such a rule but must check for loops.)" },
                  { text: 'The cheapest edge of the newest vertex', why: 'This is the wrong rule you just saw.' },
                ] },
              { q: 'Why is it safe to add the cheapest edge leaving the tree?',
                options: [
                  { text: 'Every complete network needs some edge crossing between inside and outside; swapping a pricier crossing edge for the cheapest one never makes the network worse', correct: true, why: 'This is the key fact behind Prim (and many other MST algorithms).' },
                  { text: 'Because cheap edges are always short', why: 'Weights are costs; they have nothing to do with the drawn length.' },
                  { text: "Because the tree is cheapest only at the first step, and we don't care afterwards", why: 'The argument works at <i>every</i> step, which is why the final tree is a minimum spanning tree.' },
                ] },
            ]} />
          </Check>
        </>
      )}
      <Recap>
        <li><b>Prim's rule:</b> start anywhere; repeatedly add the <b>cheapest edge that leaves the tree</b> until every vertex is in.</li>
        <li>"Cheapest edge of the newest vertex" is <b>wrong</b>: look at every edge leaving the whole tree.</li>
        <li>It works because some edge must cross from inside to outside, and the cheapest crossing edge is always safe to use.</li>
      </Recap>
    </>
  );
}
