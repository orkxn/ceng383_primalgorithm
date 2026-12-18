import { useState } from 'react';
import Quiz from '../components/Quiz.jsx';
import TreeBuilder from '../components/TreeBuilder.jsx';
import { Goal, Recap, Check, Callout } from '../components/ui.jsx';
import { campus as g } from '../core/data.js';
import { countSpanningTrees } from '../core/graphlib.js';
import { prim } from '../core/prim.js';

export default function Stage3({ onDone }) {
  const n = g.names.length;
  const best = prim(n, g.edges).weight;
  const [attempts, setAttempts] = useState([]);
  const [revealed, setRevealed] = useState(false);
  const [count, setCount] = useState(0);

  const onChange = (r, sel) => {
    if (!r.ok) return;
    const key = sel.slice().sort((a, b) => a - b).join(',');
    setAttempts(a => a.some(x => x.key === key) ? a : [...a, { key, cost: r.cost }]);
  };
  const reveal = () => { setCount(countSpanningTrees(g)); setRevealed(true); };
  const mine = attempts.length ? Math.min(...attempts.map(a => a.cost)) : 0;

  return (
    <>
      <Goal>
        <li>state the <b>minimum spanning tree (MST)</b> problem;</li>
        <li>explain why finding the cheapest spanning tree by <i>guessing</i> does not work;</li>
        <li>see why we need a <b>method</b> (an algorithm) that builds the cheapest tree.</li>
      </Goal>
      <p className="lead">The university wants to bring electricity to all <b>7 campus buildings</b>. Cables can run along the 11 routes shown; the number on a route is the cost of that cable (thousand lira).
        Every building must be connected to the others, at the <b>lowest possible total cost</b>.</p>
      <Callout title="The MST problem.">Among all spanning trees of a weighted graph, find one with the <b>smallest total weight</b>:
        a <b>minimum spanning tree (MST)</b>.</Callout>

      <h3>Try it by hand</h3>
      <ol>
        <li>Click routes to lay cables, until you have a spanning tree (6 cables, the checklist turns green).</li>
        <li>If a loop appears, remove its most expensive cable.</li>
        <li>Then lay a <i>different</i> tree and try to get a <b>cheaper</b> one. Every valid tree you build is recorded on the right.</li>
      </ol>
      <TreeBuilder graph={g} label="Campus buildings and possible cable routes. Press Enter on a route to lay or remove a cable." onChange={onChange}>
        {attempts.length > 0 && (
          <div className="panel" aria-live="polite">
            <h4>Your spanning trees</h4>
            {attempts.map((a, i) => <span key={a.key} className="pill">#{i + 1}: cost {a.cost}</span>)}
            <p className="muted small">Is your cheapest one really the cheapest possible? How could you know?</p>
            {!revealed && <button className="btn primary" onClick={reveal}>Show me how hard this problem is</button>}
          </div>
        )}
      </TreeBuilder>

      {revealed && (
        <Callout kind="warn" title="How hard is it?">
          This small campus has <b>{count}</b> different spanning trees (a computer counted them). You found {attempts.length}. Their costs differ, so you can't know that your best
          is the cheapest without looking at all the others.
          <br />With only 10 towns where <i>every</i> pair is joined there would be 10<sup>8</sup> = <b>{(1e8).toLocaleString('en-US')}</b> spanning trees,
          and with 20 towns about {(Math.pow(20, 18) / 1e23).toFixed(1)} × 10<sup>23</sup>. Trying them all is hopeless.
          <br />The cheapest tree for this campus costs <b>{best}</b> (found by Prim's algorithm, which you will learn next). Your best: <b>{mine}</b>{mine === best ? '. You found it.' : '.'}
        </Callout>
      )}

      {revealed && (
        <Check>
          <Quiz onDone={onDone} questions={[
            { q: 'Why is finding the cheapest network by guessing hard?', hint: 'Think about how many spanning trees there are, and what tells you that you are done.',
              options: [
                { text: 'There are very many spanning trees, and nothing tells you whether the one you have is the cheapest', correct: true, why: 'We need a method that <i>builds</i> a cheapest tree, instead of trying trees.' },
                { text: 'Because most graphs have no spanning tree at all', why: `Every connected graph has at least one spanning tree; the campus has ${count}.` },
                { text: 'Because all spanning trees cost the same', why: 'You saw different costs above.' },
              ] },
            { q: 'What exactly is the <b>minimum spanning tree</b> problem?',
              options: [
                { text: 'Among all spanning trees, find one with the smallest total weight', correct: true, why: 'There can be several MSTs with the same cost, but their total weight is always the same.' },
                { text: 'Find the cheapest path from one town to another', why: 'That is the <i>shortest path</i> problem, a different question.' },
                { text: 'Find the cheapest single road', why: 'An MST must connect <i>all</i> vertices, so it needs n − 1 roads.' },
              ] },
            { q: 'A friend says: "I found a spanning tree of cost 26, and I tried hard, so it must be the cheapest." Is that a proof?',
              options: [
                { text: 'No: trying hard proves nothing; we need a method that is <i>guaranteed</i> to find the cheapest', correct: true, why: 'That is what Prim\'s algorithm provides, and the next stage shows the idea.' },
                { text: 'Yes: if you cannot find a cheaper one, there is none', why: 'Not finding one is not proof. This campus has ' + count + ' trees; a cheaper one may be hiding.' },
              ] },
          ]} />
        </Check>
      )}
      <Recap>
        <li>The <b>MST problem</b>: the cheapest way to connect everything with no waste.</li>
        <li>Spanning trees are very <b>numerous</b>; guessing is not a method.</li>
        <li>We want a step-by-step <b>algorithm</b> that is guaranteed to give the cheapest tree: Prim's.</li>
      </Recap>
    </>
  );
}
