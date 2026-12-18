import { useState } from 'react';
import GraphView from '../components/GraphView.jsx';
import Quiz, { Html } from '../components/Quiz.jsx';
import { Goal, Recap, Check, Think } from '../components/ui.jsx';
import { towns as g } from '../core/data.js';
import { nm } from '../core/steps.js';

export default function Stage1({ onDone }) {
  const deg = g.names.map(() => 0);
  g.edges.forEach(([u, v]) => { deg[u]++; deg[v]++; });
  const best = deg.indexOf(Math.max(...deg));
  const [sel, setSel] = useState(-1);
  const [solved, setSolved] = useState(false);
  const [fb, setFb] = useState(null);
  const nb = new Set(), inc = new Set();
  if (sel >= 0) g.edges.forEach(([u, v], ei) => { if (u === sel) { nb.add(v); inc.add(ei); } if (v === sel) { nb.add(u); inc.add(ei); } });

  const answer = () => {
    if (sel === best) {
      setSolved(true);
      setFb({ kind: 'good', html: `<b>Yes.</b> <b>${nm(g, best)}</b> has ${deg[best]} roads; every other town has at most ${Math.max(...deg.filter((_, i) => i !== best))}.` });
    } else setFb({ kind: 'bad', html: sel < 0 ? 'Select a town first.' : `<b>${nm(g, sel)}</b> has ${deg[sel]} road${deg[sel] === 1 ? '' : 's'}. Another town has more. Click the others and compare.` });
  };

  return (
    <>
      <Goal>
        <li>say what a <b>graph</b>, a <b>vertex</b> and an <b>edge</b> are;</li>
        <li>turn a map into a graph, and read a graph as a map;</li>
        <li>find the <b>degree</b> of a vertex (how many edges touch it).</li>
      </Goal>
      <p className="lead">Six towns lie in a valley, and some of them are joined by roads. On the left is the <b>map</b>; on the right is the same thing drawn as a <b>graph</b>:
        just <i>points</i> and <i>lines</i>. We keep only what matters: <b>which towns exist and which of them are joined</b>.</p>
      <div className="cols">
        <figure>
          <GraphView graph={g} theme="map" weights={false} label="Map of six towns and their roads" />
          <figcaption>A map: towns and roads.</figcaption>
        </figure>
        <figure>
          <GraphView graph={g} weights={false} label="Graph of six towns and their roads" onVertex={setSel}
            vertex={i => ({ cls: i === sel ? 'v-tree v-cur' : (nb.has(i) ? 'v-front' : 'v-far'), aria: `${nm(g, i)}${i === sel ? ', selected' : ''}` })}
            edge={ei => ({ cls: inc.has(ei) ? 'e-cand' : '' })} />
          <figcaption>The same map as a graph. <b>Click a town.</b></figcaption>
        </figure>
      </div>
      <div className="statusline" aria-live="polite">
        {sel < 0 ? 'Click a town in the graph to see its roads.' : <><b>{nm(g, sel)}</b> has <b>{deg[sel]}</b> road{deg[sel] === 1 ? '' : 's'} (degree {deg[sel]}): to {[...nb].map(i => nm(g, i)).join(', ')}.</>}
      </div>

      <h3>The four words you need</h3>
      <dl className="defs">
        <dt>vertex</dt><dd>a point of the graph. Here: a town. (Plural: <i>vertices</i>.)</dd>
        <dt>edge</dt><dd>a line joining two vertices. Here: a road.</dd>
        <dt>neighbours</dt><dd>two vertices joined by an edge. Highlighted towns above are the neighbours of the selected one.</dd>
        <dt>degree</dt><dd>how many edges touch a vertex, i.e. how many roads leave the town.</dd>
      </dl>

      <h3>Graphs are everywhere</h3>
      <p>Whenever you have <i>things</i> and <i>connections between them</i>, you have a graph:</p>
      <ul>
        <li>towns and the <b>roads</b> between them (this lesson);</li>
        <li>buildings and the <b>cables</b> or <b>water pipes</b> between them (stage 3 onwards);</li>
        <li>airports and <b>flights</b>; people and <b>friendships</b>; web pages and <b>links</b>.</li>
      </ul>
      <Think q="On the map the road Aksu–Ceyhan looks long and Aksu–Bora looks short. Does that length matter in the graph?">
        No. In a graph only <i>which</i> vertices are joined matters, not how the lines are drawn. You could move the towns around and stretch the lines,
        and it would be the same graph. (Distances or prices appear only when we attach <b>numbers</b> to edges; that is the next stage.)
      </Think>

      <Check>
        <p><b>Part 1.</b> Select the town with the <b>most roads</b>, then press the button.</p>
        <button className="btn primary" disabled={sel < 0 || solved} onClick={answer}>This is my answer</button>
        {fb && <Html as="div" className={`fb ${fb.kind}`} role="status" html={fb.html} />}
        {solved && (
          <Quiz title="Part 2" onDone={onDone} questions={[
            { q: 'How many <b>roads</b> (edges) does this map have?', hint: 'Count the lines in the graph, one by one.',
              options: [
                { text: String(g.edges.length), correct: true, why: `Count the lines: ${g.edges.length}. (Check: adding all degrees gives ${deg.reduce((a, b) => a + b)}, exactly twice the number of edges, because each edge touches two vertices.)` },
                { text: String(g.names.length), why: 'That is the number of <i>towns</i> (vertices), not roads.' },
                { text: String(g.edges.length + 1), why: 'Recount the lines; one too many.' },
              ] },
            { q: 'In a graph, what is an <b>edge</b>?',
              options: [
                { text: 'A line that joins two vertices', correct: true, why: 'In our map, a road between two towns.' },
                { text: 'A point of the graph', why: 'That is a <i>vertex</i>.' },
                { text: 'A number written on the map', why: 'Numbers (costs) come in the next stage; they are attached to edges, but the edge is the line itself.' },
              ] },
            { q: 'You redraw the graph with the towns in different places, but the same towns are joined by the same roads. Is it the same graph?',
              options: [
                { text: 'Yes: only who is joined to whom matters', correct: true, why: 'The drawing is just a picture of the graph.' },
                { text: 'No: the positions are part of the graph', why: 'Positions only help us to draw; they carry no information.' },
              ] },
          ]} />
        )}
      </Check>
      <Recap>
        <li>A graph = <b>vertices</b> (points) + <b>edges</b> (lines between them).</li>
        <li>Only the connections matter, not the drawing.</li>
        <li>Degree = number of edges at a vertex.</li>
      </Recap>
    </>
  );
}
