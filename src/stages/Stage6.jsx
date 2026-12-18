import { useMemo } from 'react';
import Lab from '../components/Lab.jsx';
import PQPlay from '../components/PQPlay.jsx';
import Quiz from '../components/Quiz.jsx';
import { Goal, Recap, Check, Callout } from '../components/ui.jsx';
import { lineLabel } from '../components/code.js';
import { campus as g } from '../core/data.js';
import { buildSteps, nm } from '../core/steps.js';

export default function Stage6({ onDone }) {
  const ent = useMemo(() => buildSteps(g, 0).find(s => s.discarded.length).discarded[0], []);
  const ln = lineLabel;
  return (
    <>
      <Goal>
        <li>explain what a <b>priority queue</b> is and why Prim uses one;</li>
        <li>explain a <b>stale entry</b> and why it is skipped;</li>
        <li>point to the line of the code that does each thing you saw in stage 5;</li>
        <li>state the running time of Prim: <b>O(m log m)</b>.</li>
      </Goal>
      <p className="lead">The step-by-step run you saw is exactly what a program does. The question the program must answer at every step is
        <i> "which edge leaving the tree is the cheapest?"</i> Scanning all edges each time would be slow. A <b>priority queue</b> answers it fast.</p>

      <div className="cols">
        <div className="card"><h3 style={{ marginTop: 0 }}>Priority queue</h3>
          <p>A waiting line where the entry with the <b>smallest key</b> always leaves first, whatever order the entries came in. Our entries are pairs <b>(key, vertex)</b>: "this vertex can join the tree for this cost".
            Putting an entry in and taking the smallest out each cost about log(size) steps (the program uses a <i>binary heap</i>).</p></div>
        <div className="card"><h3 style={{ marginTop: 0 }}>Stale entries</h3>
          <p>When a vertex gets a <b>better key</b>, its old entry is still inside the queue, and removing it from the middle is expensive. So we add the new entry and
            leave the old one. The old one is <b>stale</b>: when it comes out, the vertex is already in the tree, so the program just <b>skips it</b> ({ln('stale')}).
            (Another approach, <i>decrease-key</i>, updates the entry in place but needs a fancier queue.)</p></div>
      </div>

      <h3>Play with a priority queue</h3>
      <p>Push a few (key, vertex) pairs in any order, then pop. Click <i>Load an example</i> to see the stale case.</p>
      <PQPlay />

      <h3>The code, linked to the steps you know</h3>
      <p>Press Next: the highlighted lines are the ones that run in that step. Read the message on the right, then find the line that did it.</p>
      <Lab graph={g} label="Campus graph with the Prim code" showGuide={false} />
      <div className="card">
        <table className="edges"><tbody>
          <tr><td><b>{ln('init', 'key0', 'push0')}</b></td><td>Step "Start": keys are ∞, the start key is 0, and (0, start) enters the queue.</td></tr>
          <tr><td><b>{ln('while', 'pop')}</b></td><td>"Pop": take the entry with the smallest key.</td></tr>
          <tr><td><b>{ln('stale')}</b></td><td>The vertex is already in the tree: a stale entry, skipped.</td></tr>
          <tr><td><b>{ln('join', 'edge')}</b></td><td>The vertex joins the tree, together with the edge that brought it.</td></tr>
          <tr><td><b>{ln('loop', 'test')}</b></td><td>"Look at the roads": for each neighbour outside the tree, is this road cheaper than its key?</td></tr>
          <tr><td><b>{ln('relax', 'push')}</b></td><td>Yes: lower the key, remember the road, and push the new entry (the old one becomes stale).</td></tr>
        </tbody></table>
      </div>

      <Callout title="Running time.">
        Every edge pushes at most one entry from each of its two ends, so the queue holds at most 2m entries (m = number of edges), and each push or pop costs O(log m).
        Total: <b>O(m log m)</b>. A graph with 100,000 vertices and 200,000 edges takes about half a second. Without a queue, scanning all vertices for the smallest key
        each time costs O(n²), which is far too slow there.
      </Callout>
      <Callout kind="warn" title="Try the program without this page.">
        The same Prim runs from the command line: <code>node prim.js tests/T1.txt</code> prints <code>weight 24  edges 6  connected yes</code>.
        It reads a graph file (first line <code>n m</code>, then <code>u v w</code> lines) and starts at vertex 0.
      </Callout>

      <Check>
        <Quiz onDone={onDone} questions={[
          { q: `In the run above, the entry <b>(${ent[0]}, ${nm(g, ent[1])})</b> comes out of the queue and is thrown away. Why is that safe?`, hint: 'Look at the "stale" rule in the "Stale entries" box above.',
            options: [
              { text: `${nm(g, ent[1])} is already in the tree (it joined earlier through a cheaper road), so this old entry no longer matters`, correct: true, why: 'Exactly: the first time a vertex comes out of the queue it has its smallest key, so later entries of the same vertex can only be stale.' },
              { text: 'Because its key is the largest in the queue', why: 'Stale entries are recognised by <i>inTree[vertex]</i>, not by their key.' },
              { text: `Because ${nm(g, ent[1])} has no roads`, why: 'Roads have nothing to do with it; the vertex was simply already added.' },
            ] },
          { q: 'The running time of Prim with a binary-heap priority queue is…',
            options: [
              { text: 'O(m log m), with m edges', correct: true, why: 'Each edge causes at most two pushes, and every push or pop costs O(log m).' },
              { text: 'O(n²)', why: 'That is the running time of the simple version without a queue (scan all vertices for the smallest key each time).' },
              { text: 'O(n)', why: 'Too good to be true: we must at least look at every edge, and the queue operations cost log m each.' },
            ] },
          { q: 'Why does the program test <code>if (stale) continue</code> right after taking an entry out of the queue?',
            options: [
              { text: 'Because old entries are not removed when a key improves, so some entries that come out are out of date', correct: true, why: 'Skipping them is cheap. Deleting from the middle of a heap is not.' },
              { text: 'To stop the program after the last vertex', why: 'The loop ends when the queue is empty.' },
              { text: 'To check that the graph is connected', why: 'Connectivity is detected differently (by counting the components).' },
            ] },
          { q: 'Which line of the code lowers the key of a neighbour?',
            options: [
              { text: `The lines in ${ln('relax')} (key[v] = w and parent[v] = u), inside the test w < key[v]`, correct: true, why: 'It runs only when the new road is cheaper than the best known one.' },
              { text: `The line in ${ln('pop')}`, why: 'That line takes the smallest entry out of the queue; it does not change any key.' },
            ] },
        ]} />
      </Check>
      <Recap>
        <li>A <b>priority queue</b> hands out the smallest (key, vertex) first, so Prim finds the cheapest edge leaving the tree quickly.</li>
        <li>An improved key adds a new entry; the old one becomes <b>stale</b> and is skipped when it comes out.</li>
        <li>Running time <b>O(m log m)</b>. You can now run Prim by hand and explain why it gives the cheapest network.</li>
      </Recap>
    </>
  );
}
