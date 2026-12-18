import { useId, useState } from 'react';
import { letter } from '../core/graphlib.js';

// SVG graph drawing.
//   vertex(i) -> { cls, badge, aria }     edge(ei) -> { cls, aria }
// State classes (styles.css): v-tree / v-front / v-far / v-cur, e-tree / e-new / e-cand / e-rej / e-faint / e-bad.
// Colour is never the only cue: tree = solid + filled, candidate = dashed, rejected = dotted.
// Hovering a vertex highlights its edges; the vertex size and labels scale with the number of vertices.
const activate = fn => e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } };

export default function GraphView({ graph, vertex, edge, onVertex, onEdge, theme = 'graph', weights = true, label = 'Graph', w, h, grid = true }) {
  const W = w || graph.w || 620, H = h || graph.h || 400;
  const n = graph.names.length;
  const R = n <= 8 ? 21 : n <= 13 ? 18 : 15;
  const showNames = n <= 12;
  const dense = n > 12;
  const [hv, setHv] = useState(-1);
  const pid = 'dots' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const vname = i => (graph.names && graph.names[i]) || letter(i);

  return (
    <div className={`graphview${dense ? ' dense' : ''}`}>
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={label} className={`theme-${theme}`}>
        {theme === 'map'
          ? <rect className="mapbg" x="0" y="0" width={W} height={H} rx="12" />
          : grid && (
            <>
              <defs><pattern id={pid} width="22" height="22" patternUnits="userSpaceOnUse"><circle className="dot" cx="1.5" cy="1.5" r="1.1" /></pattern></defs>
              <rect className="canvas-bg" x="0" y="0" width={W} height={H} />
              <rect x="0" y="0" width={W} height={H} fill={`url(#${pid})`} />
            </>
          )}
        {graph.edges.map(([u, v, wt], ei) => {
          const [x1, y1] = graph.pos[u], [x2, y2] = graph.pos[v];
          const info = (edge && edge(ei)) || {};
          const cls = info.cls || '';
          const hl = hv >= 0 && (u === hv || v === hv) ? ' e-hl' : '';
          const txt = String(wt), bw = (dense ? 10 : 12) + (dense ? 6.4 : 7.6) * txt.length;
          const short = Math.hypot(x2 - x1, y2 - y1) < 2 * R + bw + 10;   // pill would sit on top of the vertices
          const interactive = !!onEdge;
          return (
            <g key={ei} className={`edge ${cls}${hl}`}
               {...(interactive ? { tabIndex: 0, role: 'button', 'aria-label': info.aria || `Edge between ${vname(u)} and ${vname(v)}, weight ${wt}`,
                 onClick: () => onEdge(ei), onKeyDown: activate(() => onEdge(ei)) } : {})}>
              <line className="hit" x1={x1} y1={y1} x2={x2} y2={y2} />
              <line className="line" x1={x1} y1={y1} x2={x2} y2={y2} />
              {cls.includes('e-new') && <line key={`d${ei}-${cls}`} className="draw" pathLength="1" x1={x1} y1={y1} x2={x2} y2={y2} />}
              {theme === 'map' && <line className="road-mid" x1={x1} y1={y1} x2={x2} y2={y2} />}
              {weights && (
                <g className={`wt${short ? ' short' : ''}`} transform={`translate(${(x1 + x2) / 2},${(y1 + y2) / 2})`}>
                  <rect x={-bw / 2} y="-10" width={bw} height="20" rx="6" /><text>{txt}</text>
                </g>
              )}
            </g>
          );
        })}
        {graph.pos.map(([x, y], i) => {
          const info = (vertex && vertex(i)) || {};
          const name = vname(i), hasName = name !== letter(i);
          const interactive = !!onVertex;
          const hover = { onMouseEnter: () => setHv(i), onMouseLeave: () => setHv(-1) };
          if (theme === 'map') {
            const bw = Math.max(64, 18 + 7.8 * name.length);
            return (
              <g key={i} className={`vertex ${info.cls || ''}`} transform={`translate(${x},${y})`} {...hover}>
                <rect className="body" x={-bw / 2} y="-17" width={bw} height="34" rx="9" />
                <text className="inside">{name}</text>
              </g>
            );
          }
          const badgeW = info.badge ? 12 + 7 * String(info.badge).length : 0;
          return (
            <g key={i} className={`vertex ${info.cls || ''}${hv === i ? ' v-hov' : ''}`} transform={`translate(${x},${y})`} {...hover}
               {...(interactive ? { tabIndex: 0, role: 'button', 'aria-label': info.aria || `Vertex ${name}`,
                 onClick: () => onVertex(i), onKeyDown: activate(() => onVertex(i)) } : {})}>
              <circle className="ring" r={R + 5} />
              <circle className="body" r={R} />
              <text className="inside" style={{ fontSize: R < 18 ? 12 : 14 }}>{letter(i)}</text>
              {hasName && showNames && <text className="name" y={R + 14}>{name}</text>}
              {info.badge && (
                <g className="badge" transform={`translate(${R * .7 + badgeW / 2},${-R - 4})`}>
                  <rect x={-badgeW / 2} y="-10" width={badgeW} height="20" rx="10" /><text>{info.badge}</text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
