import { useMemo } from 'react';
import HeroGraph from '../components/HeroGraph.jsx';
import GraphView from '../components/GraphView.jsx';
import Icon from '../components/Icon.jsx';
import { garden, mini, miniSomeTree } from '../core/data.js';
import { checkSpanningTree } from '../core/graphlib.js';
import { prim } from '../core/prim.js';
import { STAGES } from './stages.js';

export default function Landing({ passed }) {
  const { some, mst, mstEdges } = useMemo(() => {
    const r = prim(mini.names.length, mini.edges);
    const set = new Set(r.treeEdges.map(([a, b, w]) => mini.edges.findIndex(([u, v, x]) => x === w && ((u === a && v === b) || (u === b && v === a)))));
    return { some: checkSpanningTree(mini, miniSomeTree).cost, mst: r.weight, mstEdges: set };
  }, []);
  const someSet = new Set(miniSomeTree);
  const next = STAGES.findIndex((_, i) => !passed.includes(i));
  const startHref = `#/learn/${next < 0 ? 1 : next + 1}`;

  return (
    <>
      <div className="container">
        <section className="hero">
          <div>
            <span className="eyebrow"><span className="dot" />Interactive course · Minimum spanning trees</span>
            <h1>Connect everything.<br /><span className="hl">Pay the least.</span></h1>
            <p className="lede">
              A minimum spanning tree is the cheapest way to connect every point of a network. Prim's algorithm finds it by growing one tree,
              always through the cheapest edge. Learn it from zero, then run it yourself, step by step, with the real code beside every move.
            </p>
            <div className="hero-cta">
              <a className="btn primary lg" href={startHref}>{passed.length ? 'Continue the course' : 'Start the course'} <Icon name="arrow" /></a>
              <a className="btn lg" href="#/visualizer">Open the visualizer</a>
            </div>
            <div className="hero-meta">
              <span><Icon name="layers" size={14} />6 short stages</span>
              <span><Icon name="clock" size={14} />about 30 minutes</span>
              <span><Icon name="check" size={14} />no prior knowledge needed</span>
            </div>
          </div>
          <HeroGraph graph={garden} />
        </section>
      </div>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="kicker">The idea in three pictures</div>
            <h2>From a graph to its cheapest tree</h2>
            <p>Points joined by weighted lines. Keep just enough lines to connect every point, with no loops. Of all ways to do that, find the cheapest.</p>
          </div>
          <div className="trio">
            <figure>
              <div className="frame"><GraphView graph={mini} label="A weighted graph with 5 vertices and 7 edges" /></div>
              <figcaption><b>A weighted graph</b><span>5 vertices, 7 edges. Each edge has a cost: its weight.</span></figcaption>
            </figure>
            <figure>
              <div className="frame"><GraphView graph={mini} label={`A spanning tree of cost ${some}`}
                edge={ei => ({ cls: someSet.has(ei) ? 'e-tree' : 'e-faint' })} vertex={() => ({ cls: 'v-tree' })} /></div>
              <figcaption><b>A spanning tree · cost {some}</b><span>Connects all 5 vertices with 4 edges and no loop.</span></figcaption>
            </figure>
            <figure>
              <div className="frame"><GraphView graph={mini} label={`The minimum spanning tree, cost ${mst}`}
                edge={ei => ({ cls: mstEdges.has(ei) ? 'e-tree' : 'e-faint' })} vertex={() => ({ cls: 'v-tree' })} /></div>
              <figcaption><b>The minimum spanning tree · cost {mst}</b><span>No other spanning tree is cheaper. Prim finds it in 4 steps.</span></figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="kicker">The course</div>
            <h2>Six stages, each ending with a check</h2>
            <p>Every stage builds on the one before. You learn by doing: click, build, predict, and get an explanation for every wrong answer.</p>
          </div>
          <ol className="outline">
            {STAGES.map((s, i) => {
              const done = passed.includes(i);
              const open = i === 0 || passed.includes(i - 1) || done;
              return (
                <li key={s.title} className={done ? 'done' : ''}>
                  <a href={open ? `#/learn/${i + 1}` : '#/learn/' + (next + 1)} aria-label={`Stage ${i + 1}: ${s.title}${done ? ' (complete)' : open ? '' : ' (locked)'}`}>
                    <span className="n">{done ? <Icon name="check" size={14} /> : i + 1}</span>
                    <span><span className="t">{s.title}</span><br /><span className="d">{s.blurb}</span></span>
                    <span className="s">{done ? 'Complete' : open ? <>Start <Icon name="arrow" size={14} /></> : <><Icon name="lock" size={14} />Locked</>}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <a className="link-tile" href="#/visualizer">
            <b><Icon name="graph" size={18} />Visualizer</b>
            <span>Run Prim on any graph: presets, random graphs, your own edits. Play, pause, scrub and see the code that runs.</span>
          </a>
          <a className="link-tile" href="#/guide">
            <b><Icon name="book" size={18} />Guide</b>
            <span>The reference: how Prim works, a worked example, running time, applications and Prim vs Kruskal.</span>
          </a>
        </div>
      </section>
    </>
  );
}
