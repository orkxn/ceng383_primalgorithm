import { useEffect, useMemo, useRef, useState } from 'react';
import GraphView from './GraphView.jsx';
import Icon from './Icon.jsx';
import { Html } from './Quiz.jsx';
import { buildSteps, explainPick, nm } from '../core/steps.js';
import { CODE, linesFor } from './code.js';

// The Prim lab: step-by-step viewer (Watch, with play/pause and a timeline) and the
// learner-driven mode (You choose). Shows the tree, candidate edges, keys, the priority
// queue and the running lines of prim(). Every number comes from buildSteps(), which
// replays the events of prim() itself, so picture, text and code always agree.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SPEEDS = [[0.5, '0.5×'], [1, '1×'], [2, '2×'], [4, '4×']];

// Explanation for one step: { title, html }
function describe(g, s, prev) {
  const N = i => `<b>${esc(nm(g, i))}</b>`, T = i => esc(nm(g, i));
  if (s.kind === 'init') {
    return { title: `Start at ${T(s.vertex)}`,
      html: `<p>Nothing is in the tree yet. Every vertex gets key <b>∞</b> ("no known way to reach it"), except the start ${N(s.vertex)}, whose key is <b>0</b>.</p>` +
        `<p>The priority queue holds a single entry: (0, ${T(s.vertex)}).</p>` };
  }
  if (s.kind === 'newcomp') {
    return { title: `New component: start again at ${T(s.vertex)}`,
      html: `<p>The queue is empty, but some vertices were never reached: the graph is <b>not connected</b>. No edge leads to them, so Prim starts a fresh tree at ${N(s.vertex)}.</p>` +
        `<p>Together the trees form a minimum spanning <b>forest</b>.</p>` };
  }
  if (s.kind === 'done') {
    const edges = s.after.treeEdges.length;
    let h = '';
    if (s.discarded.length) h += `<p class="stale-note">The queue still held ${s.discarded.map(d => `(${d[0]}, ${T(d[1])})`).join(', ')}: stale entries of vertices already in the tree. They are popped and ignored.</p>`;
    h += `<p>The queue is empty. The ${s.connected ? 'tree' : 'forest'} has <b>${edges}</b> edge${edges === 1 ? '' : 's'} and total weight <b>${s.total}</b>.</p>`;
    h += s.connected ? `<p>That is n − 1 = ${g.names.length - 1} edges, as every spanning tree has, and no other spanning tree is cheaper.</p>`
      : `<p>The graph is not connected, so no spanning tree exists; this is the cheapest spanning forest.</p>`;
    return { title: `Done: ${s.connected ? 'minimum spanning tree' : 'minimum spanning forest'}, weight ${s.total}`, html: h };
  }
  let h = '';
  if (s.discarded.length) {
    h += `<p class="stale-note">First the queue hands out ${s.discarded.map(d => `<b>(${d[0]}, ${T(d[1])})</b>`).join(', ')}. ` +
      `${s.discarded.length > 1 ? 'Those vertices are' : T(s.discarded[0][1]) + ' is'} already in the tree, so ` +
      `${s.discarded.length > 1 ? 'these entries are' : 'this entry is'} <b>stale</b> and skipped (line ${CODE.tags.stale[0] + 1}).</p>`;
  }
  let title;
  if (s.parent < 0) {
    title = `${T(s.vertex)} joins the tree`;
    h += `<p>Pop (0, ${T(s.vertex)}): the start vertex becomes the first vertex of the tree.</p>`;
  } else {
    title = `Add ${T(s.parent)}–${T(s.vertex)} (weight ${s.weight})`;
    const pv = prev.after;
    const cands = pv.key.map((k, v) => [k, v]).filter(([k, v]) => !pv.inTree[v] && k < Infinity).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const ties = cands.filter(([k]) => k === s.weight).length;
    h += `<p class="why"><b>Why this edge?</b> Outside vertices that can be reached: ${cands.map(([k, v]) => `${T(v)}&nbsp;(${k})`).join(', ')}. ` +
      `The cheapest edge leaving the tree costs <b>${s.weight}</b>, so ${N(s.vertex)} joins through ${N(s.parent)}.` +
      (ties > 1 ? ` (${ties} vertices tie at ${s.weight}; the program takes the lowest-numbered one. Either choice gives a minimum tree.)` : '') + `</p>`;
  }
  const rows = s.neighbors.map(a => {
    if (a.res === 'tree') return `<li>${N(a.v)} (edge ${a.w}): already in the tree, ignored.</li>`;
    if (a.res === 'better') return a.old === Infinity
      ? `<li>${N(a.v)} (edge ${a.w}): key ∞ → <b>${a.w}</b>. First known way in; push (${a.w}, ${T(a.v)}).</li>`
      : `<li>${N(a.v)} (edge ${a.w}): key ${a.old} → <b>${a.w}</b>, cheaper. Push (${a.w}, ${T(a.v)}); the old entry (${a.old}, ${T(a.v)}) becomes stale.</li>`;
    return `<li>${N(a.v)} (edge ${a.w}): not cheaper than key ${a.cur}, unchanged.</li>`;
  });
  h += rows.length ? `<p>Then update the keys of ${N(s.vertex)}'s neighbours:</p><ul>${rows.join('')}</ul>` : `<p>${N(s.vertex)} has no edges.</p>`;
  return { title, html: h };
}

export default function Lab({ graph, startSelect = true, label = 'Prim lab', onFinish, onPick, showGuide = true, initialStart = 0 }) {
  const g = graph, n = g.names.length;
  const [mode, setMode] = useState('watch');
  const [start, setStart] = useState(Math.min(initialStart, n - 1));
  const [hideKeys, setHideKeys] = useState(false);
  const [idx, setIdx] = useState(0);
  const [fb, setFb] = useState(null);            // { kind: 'good'|'bad'|'hint-box', html }
  const [mistakes, setMistakes] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const fired = useRef(false);
  const steps = useMemo(() => buildSteps(g, start), [g, start]);
  const learn = mode === 'learn', lo = learn ? 1 : 0, last = steps.length - 1;
  const s = steps[Math.min(idx, last)], st = s.after;
  const awaiting = learn && idx + 1 < steps.length && steps[idx + 1].kind === 'add';
  const hide = learn && hideKeys;
  const finalEdges = steps[last].after.treeEdges.length;

  const restart = (m, sv) => { setMode(m); setStart(sv); setIdx(m === 'learn' ? 1 : 0); setFb(null); setMistakes(0); setPlaying(false); fired.current = false; };

  useEffect(() => {
    if (idx >= last && !fired.current) {
      fired.current = true;
      if (onFinish) onFinish({ mode, mistakes, total: steps[last].total, start });
    }
  }, [idx]); // eslint-disable-line

  // playback
  useEffect(() => {
    if (!playing) return undefined;
    if (learn || idx >= last) { setPlaying(false); return undefined; }
    const t = setTimeout(() => { setIdx(i => Math.min(i + 1, last)); setFb(null); }, 1300 / speed);
    return () => clearTimeout(t);
  }, [playing, idx, speed, learn, last]);

  const go = d => {
    if (d > 0 && (awaiting || idx >= last)) return;
    if (d < 0 && idx <= lo) return;
    setIdx(idx + d); setFb(null);
  };
  const togglePlay = () => {
    if (learn) return;
    if (!playing && idx >= last) { setIdx(0); fired.current = true; }
    setPlaying(!playing);
  };
  const pick = v => {
    if (!awaiting) return;
    const r = explainPick(g, steps, idx, v);
    if (r.ok) { setIdx(idx + 1); setFb({ kind: 'good', html: `<b>Correct.</b> ${esc(nm(g, v))} is the cheapest way to grow the tree.` }); if (onPick) onPick({ ok: true }); }
    else { setMistakes(m => m + 1); setFb({ kind: 'bad', html: `<b>Not that one.</b> ${r.html}` }); if (onPick) onPick({ ok: false }); }
  };
  const hint = () => {
    if (!awaiting) return;
    const mn = Math.min(...st.key.filter((k, v) => !st.inTree[v]));
    setFb({ kind: 'hint-box', html: `<b>Hint.</b> Look at the dashed edges that leave the tree. The cheapest one costs <b>${mn}</b>. Which outside vertex does it reach?` });
  };
  const onKey = e => {
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); setPlaying(false); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); setPlaying(false); go(-1); }
    if (e.key === 'p' || e.key === 'P') { e.preventDefault(); togglePlay(); }
  };

  const onLine = useMemo(() => {
    const on = new Set();
    for (const t of linesFor(s)) for (const li of (CODE.tags[t] || [])) on.add(li);
    return on;
  }, [s]);
  const text = useMemo(() => describe(g, s, steps[Math.max(idx - 1, 0)]), [g, s, steps, idx]);

  // keep the running lines visible inside the (height-capped) code panel, without scrolling the page
  const codeRef = useRef(null);
  useEffect(() => {
    const pre = codeRef.current;
    const first = pre && pre.querySelector('.cl.run');
    if (!first) return;
    const top = first.offsetTop, bottom = top + first.offsetHeight;
    if (top < pre.scrollTop || bottom > pre.scrollTop + pre.clientHeight) {
      const LH = 21;                                   // line height: scroll in whole lines so none is cut off
      pre.scrollTo({ top: Math.max(0, Math.round((top - pre.clientHeight / 3) / LH) * LH), behavior: 'smooth' });
    }
  }, [onLine]);

  // keep the current row of the keys table visible (the table scrolls for big graphs)
  const keysRef = useRef(null);
  useEffect(() => {
    const box = keysRef.current, row = box && box.querySelector('tr.r-cur');
    if (!row) return;
    if (row.offsetTop < box.scrollTop + 28 || row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight) {
      box.scrollTo({ top: Math.max(0, row.offsetTop - box.clientHeight / 2), behavior: 'smooth' });
    }
  }, [idx, start]);

  const vertex = i => {
    const cls = st.inTree[i] ? 'v-tree' : (st.key[i] < Infinity ? 'v-front' : 'v-far');
    const cur = (s.kind === 'add' || s.kind === 'init' || s.kind === 'newcomp') && s.vertex === i ? ' v-cur' : '';
    const badge = st.inTree[i] ? '' : (hide ? '' : (st.key[i] === Infinity ? (n > 12 ? '' : '∞') : String(st.key[i])));
    const state = st.inTree[i] ? 'in the tree' : (st.key[i] < Infinity ? (hide ? 'reachable' : 'key ' + st.key[i]) : 'not reachable yet');
    return { cls: cls + cur, badge, aria: `${nm(g, i)}, ${state}${awaiting && !st.inTree[i] ? '. Press Enter to choose it.' : ''}` };
  };
  const edge = ei => {
    const [u, v, w] = g.edges[ei];
    let cls = '', what = 'not considered yet';
    if (st.treeEdges.includes(ei)) { cls = 'e-tree' + (s.kind === 'add' && s.edge === ei ? ' e-new' : ''); what = 'tree edge'; }
    else if (st.inTree[u] && st.inTree[v]) { cls = 'e-rej'; what = 'rejected: both ends already in the tree'; }
    else if (st.inTree[u] !== st.inTree[v]) { cls = 'e-cand'; what = 'candidate: leaves the tree'; }
    return { cls, aria: `Edge ${nm(g, u)} to ${nm(g, v)}, weight ${w}, ${what}` };
  };

  const weightSoFar = st.treeEdges.reduce((a, ei) => a + g.edges[ei][2], 0);
  const staleCount = st.queue.filter(([, v]) => st.inTree[v]).length;
  let queueFirst = true;

  return (
    <div className="lab" onKeyDown={onKey}>
      {showGuide && (
        <details className="guide">
          <summary>How to read this view</summary>
          <ul>
            <li><b>Filled green</b> vertices and <b>solid</b> edges are in the tree. <b>Dashed amber</b> marks candidates: outside vertices with an edge into the tree, and those edges. <b>Dotted</b> edges are rejected (both ends already in the tree). The newest edge is <b>blue</b>.</li>
            <li>The number next to an outside vertex is its <b>key</b>: the weight of the cheapest edge joining it to the tree (∞ if there is none yet).</li>
            <li><b>Watch</b>: step with the arrows, press play, or drag the timeline. Keyboard: <kbd>←</kbd> <kbd>→</kbd> step, <kbd>P</kbd> play/pause. <b>You choose</b>: click the vertex Prim adds next; a wrong pick is explained.</li>
          </ul>
        </details>
      )}
      <div className="lab-toolbar">
        <div className="seg" role="group" aria-label="Mode">
          <button className={`seg-btn${!learn ? ' on' : ''}`} aria-pressed={!learn} onClick={() => restart('watch', start)}>Watch</button>
          <button className={`seg-btn${learn ? ' on' : ''}`} aria-pressed={learn} onClick={() => restart('learn', start)}>You choose</button>
        </div>
        {startSelect && (
          <label className="field">Start
            <select value={start} onChange={e => restart(mode, +e.target.value)}>
              {g.names.map((_, i) => <option key={i} value={i}>{nm(g, i)}</option>)}
            </select>
          </label>
        )}
        {learn
          ? <label className="field"><input type="checkbox" checked={hideKeys} onChange={e => setHideKeys(e.target.checked)} /> Hide keys</label>
          : <label className="field">Speed
              <select value={speed} onChange={e => setSpeed(+e.target.value)}>{SPEEDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
            </label>}
        <span className="rule"><b>Rule:</b> add the cheapest edge that leaves the tree.</span>
      </div>

      <div className="lab-grid">
        <div className="lab-main">
          <div className="stage-panel">
            <GraphView graph={g} label={label} vertex={vertex} edge={edge} onVertex={learn ? pick : null} />
            <div className="transport">
              <button className="btn sm icon" aria-label="Previous step" disabled={idx <= lo} onClick={() => { setPlaying(false); go(-1); }}><Icon name="prev" /></button>
              {!learn && <button className="btn sm icon primary" aria-label={playing ? 'Pause' : 'Play'} onClick={togglePlay}><Icon name={playing ? 'pause' : 'play'} /></button>}
              {!(learn && awaiting) && <button className="btn sm icon" aria-label="Next step" disabled={idx >= last} onClick={() => { setPlaying(false); go(1); }}><Icon name="next" /></button>}
              <button className="btn sm icon ghost" aria-label="Reset" title="Reset" onClick={() => restart(mode, start)}><Icon name="reset" /></button>
              {learn
                ? <><button className="btn sm ghost" onClick={hint} disabled={!awaiting}><Icon name="hint" /> Hint</button><span className="spacer" /></>
                : <input className="timeline" type="range" min={0} max={last} value={idx} aria-label="Step"
                    onChange={e => { setPlaying(false); setIdx(+e.target.value); setFb(null); }} />}
              <span className="counter">Step {idx - lo + 1} / {last - lo + 1}</span>
            </div>
          </div>
          <p className="scroll-hint">Swipe the graph sideways to see all of it.</p>
          <div className="legend" aria-hidden="true">
            <div className="grp"><span><i className="lgv tree" />in tree</span><span><i className="lgv front" />candidate</span><span><i className="lgv" />not reached</span></div>
            <div className="grp"><span><i className="lgd" />tree edge</span><span><i className="lgd new" />just added</span><span><i className="lgd cand" />candidate edge</span><span><i className="lgd rej" />rejected</span></div>
          </div>
        </div>

        <div className="panel lab-code">
          <h4>Code <small>· prim() in src/core/prim.js, running lines highlighted</small></h4>
          <pre className="code" ref={codeRef} tabIndex={0} aria-label="Source code of prim()">{CODE.lines.map((l, i) => (
            <span key={i} className={`cl${onLine.has(i) ? ' run' : ''}`}><span className="ln">{i + 1}</span>{l || ' '}</span>
          ))}</pre>
        </div>

        <aside className="lab-aside" aria-label="Algorithm state">
          <section className="panel explain">
            <div className="kicker">Step {idx - lo + 1} of {last - lo + 1}</div>
            <h4 aria-live="polite">{text.title}</h4>
            <Html as="div" className="msg" html={text.html} />
            {awaiting && <div className="your-turn"><b>Your turn.</b> Which vertex does Prim add next? Click it, or Tab to it and press Enter.</div>}
            {!awaiting && learn && idx < last && <div className="your-turn">Nothing to choose here. Press <b>next</b> to continue.</div>}
            {fb && <Html as="div" className={`fb ${fb.kind}`} role="alert" html={fb.html} />}
          </section>
          <div className="stats" aria-label="Totals">
            <div className="stat"><div className="l">Tree weight</div><div className="v">{weightSoFar}</div></div>
            <div className="stat"><div className="l">Edges</div><div className="v">{st.treeEdges.length}<small> / {finalEdges}</small></div></div>
            <div className="stat"><div className="l">In queue</div><div className="v">{st.queue.length}{staleCount > 0 && <small> ({staleCount} stale)</small>}</div></div>
          </div>
          {idx >= last && (
            <div className="result-box" aria-live="polite"><b>Result</b> from prim.js (start {nm(g, start)}): weight <b>{steps[last].total}</b>, {finalEdges} edges,
              {steps[last].connected ? ' connected' : ' not connected (forest)'}{learn ? `, ${mistakes} wrong pick${mistakes === 1 ? '' : 's'}` : ''}.</div>
          )}
          <section className="panel">
            <h4>Priority queue <small>· smallest key leaves first</small></h4>
            <div className="pq">
              {!st.queue.length && <span className="muted small">empty</span>}
              {st.queue.map(([k, v], i) => {
                const stale = st.inTree[v];
                const cls = stale ? 'chip stale' : (queueFirst ? 'chip next' : 'chip');
                if (!stale) queueFirst = false;
                return <span key={i} className={cls} title={stale ? `stale: ${nm(g, v)} is already in the tree` : ''}>({hide && !stale ? '?' : k}, {nm(g, v)}){stale && <em>stale</em>}</span>;
              })}
            </div>
          </section>
          <section className="panel">
            <h4>Keys <small>· cheapest known edge into the tree</small></h4>
            <div className="keys-wrap" ref={keysRef}><table className="keys"><tbody>
              <tr><th>Vertex</th><th>Status</th><th>Key</th><th>Via</th></tr>
              {g.names.map((_, i) => {
                const inT = st.inTree[i], k = st.key[i];
                return (
                  <tr key={i} className={`${inT ? 'r-tree' : (k < Infinity ? 'r-front' : '')}${s.kind === 'add' && s.vertex === i ? ' r-cur' : ''}`}>
                    <td>{nm(g, i)}</td>
                    <td><span className="st"><i />{inT ? 'in tree' : (k < Infinity ? 'candidate' : 'not reached')}</span></td>
                    <td className="k">{hide && !inT ? '?' : (k === Infinity ? '∞' : k)}</td>
                    <td>{st.parent[i] >= 0 && k < Infinity ? nm(g, st.parent[i]) : '—'}</td>
                  </tr>
                );
              })}
            </tbody></table></div>
          </section>
        </aside>
      </div>
    </div>
  );
}
