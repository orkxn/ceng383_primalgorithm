# Spanwise: learn Prim's algorithm

A **React** web app that teaches minimum spanning trees and Prim's algorithm to a complete beginner. CENG383 Project II.

The site has three parts:

- **Course**: six stages in order (graphs; weights and spanning trees; the MST problem; Prim's idea; Prim step by step; from idea to program). Each stage has a learning goal, explanations, "think first" prompts, interactive practice, a check with explained answers, and a recap. A stage unlocks when the one before it is passed.
- **Visualizer**: runs Prim on any graph. You can use presets (campus, garden, a disconnected graph, equal weights), random graphs with 5–20 vertices (same seed, same graph), or your own edits (add or remove vertices and edges, change weights). It has two modes. In **Watch** you play, pause, step back and forward, drag the timeline, change the speed and pick the start vertex. In **You choose** you click the next vertex yourself, and every wrong pick is explained. Next to the graph, the visualizer explains why each edge is chosen and shows the tree weight, the edge count, the priority queue, the keys table and the running lines of the real code.
- **Guide**: a reference page covering what an MST is, what Prim's algorithm is, how it works (pseudocode), a step-by-step example table, time and space complexity, applications, and Prim vs Kruskal (side by side, with a slider).

There is also a glossary, a light and dark theme (it follows the system setting the first time), and a landing page where Prim runs on its own.

## Run it (Windows 11, Google Chrome)

**Double-click `index.html`** (in this folder; `dist/index.html` is the same file). It is one self-contained file: no install, no server and no internet connection are needed.

Pages: `index.html#/` (home), `#/learn/1` … `#/learn/6`, `#/visualizer`, `#/guide`.
To unlock every stage at once for a demo, add `?all`, for example `index.html?all#/learn/5`.
The browser remembers progress and the theme; clear the site data to start over.

### Develop / rebuild (needs Node.js 18+)

```
npm install
npm start          # dev server with hot reload, opens the browser
npm run build      # rebuilds index.html and dist/index.html
```

## Test it

```
npm test
```

This does three things:

1. Regenerates `tests/T1.txt` … `T10.txt`.
2. Runs the Prim core from the command line on T1–T10 and on our own tests, writing the results to `tests/results.txt`.
3. Checks the code the web app relies on (`tests/test_steps.js`): the step recorder, the explanations of wrong picks, the random graph generator (connected, no crossing edges, same seed gives the same graph), the preset graphs, and that the Kruskal comparison finds the same weight as Prim.

### Prim without the user interface (test mode)

```
node prim.js tests/T1.txt
weight 24  edges 6  connected yes
```

Input format: the first line is `n m`, followed by `m` lines `u v w` (vertices are `0 … n-1`). Prim starts at vertex 0.
For a graph that is not connected, the output is `connected no` with the minimum spanning forest. Input can also come from stdin: `node prim.js < tests/T1.txt`.

## Structure

| File | Role |
|---|---|
| `src/core/prim.js` | **Prim core** (binary-heap priority queue, stale entries). No UI code; used by the CLI and the web app. |
| `prim.js` | Command-line test mode (reads a graph file, prints one line). |
| `src/core/steps.js` | Step recorder: replays the events of `prim()` into the steps the UI shows. It computes nothing itself. |
| `src/core/graphlib.js` | Lesson helpers: spanning-tree checker, counting spanning trees, the wrong rule, the random graph generator, and Kruskal (**used only for the Prim vs Kruskal comparison in the Guide**). |
| `src/core/data.js` | The example graphs. |
| `src/pages/` | `Landing`, `Learn` (course layout), `Visualizer`, `Guide`, and the stage list. |
| `src/stages/` | The six stages. |
| `src/components/` | `Lab` (Watch / You choose, explanation, stats, queue, keys, code), `GraphView`, `HeroGraph`, `Quiz`, `TreeBuilder`, `PickEdge`, `Walker`, `PQPlay`, `Glossary`, icons. |
| `src/styles.css` | Design system: light and dark tokens, layout, graph states. |
| `tests/` | Test graphs T1–T10, our own tests, test runners and results. |
| `index.html`, `dist/index.html` | The built app (one self-contained file). `app.html` is only the dev-server entry. |

The code shown in the lab is the real source text of `prim()` from `src/core/prim.js`, imported as raw text at build time.
The lines tagged with `//@name` comments are the ones that get highlighted.

## Accessibility

- **Keyboard only.** Tab / Shift+Tab move between controls. Enter or Space chooses a vertex or edge. In the lab, ← / → step and P plays or pauses. A "skip to content" link is provided.
- **Colour.** Colours follow the Okabe-Ito colour-blind-safe palette, and colour is never the only cue:
  - tree edges are solid and thick;
  - candidate edges are dashed;
  - rejected edges are dotted;
  - tree vertices are filled;
  - the newest edge is drawn in.
- **Motion.** With "reduce motion" switched on in the operating system, animations are turned off.

## Team

| Member | Role |
|---|---|
| Orkun Keçeli | Prim core and tests, the web app (stages, step recorder, visualizer, guide). |
| Nehir Aykır | _TODO: describe her part once the split is decided (for example learner testing, report sections, demo video)._ |

## AI tools used

| Tool | Model / version | Used for |
|---|---|---|
| Claude Code (VS Code extension) | Claude Opus 5.5 and Claude Sonnet 5.5, as shown in the session | Writing and revising the code: Prim core, step recorder, React components, styles, test scripts. Writing the teaching text and quiz questions. Running the app in headless Chrome and reading screenshots to find visual and layout problems. Explaining the assignment. |

What we checked ourselves: the Prim core against T1–T10 and our own tests (`npm test`); definitions, examples and quiz answers against the lecture notes; every screen in the browser.
The prompt log and the exported conversations are listed in the report.

## Credits

Libraries: React, Vite, `@vitejs/plugin-react` and `vite-plugin-singlefile` (all MIT). The Prim core is our own code. Colour palette: Okabe and Ito.
