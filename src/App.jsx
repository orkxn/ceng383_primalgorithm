import { useEffect, useRef, useState } from 'react';
import Glossary from './components/Glossary.jsx';
import Icon, { Logo } from './components/Icon.jsx';
import Landing from './pages/Landing.jsx';
import Learn from './pages/Learn.jsx';
import Visualizer from './pages/Visualizer.jsx';
import Guide from './pages/Guide.jsx';
import { STAGES } from './pages/stages.js';

// Hash routes (work from file:// too):  #/  #/learn/1..6  #/visualizer  #/guide[/section]
const ALL = new URLSearchParams(window.location.search).has('all');
const STORE = 'prim-lesson-progress', THEME = 'prim-theme';

function parse(hash) {
  const old = /^#s(\d)$/.exec(hash);                       // links from the previous version
  if (old) return { page: 'learn', stage: +old[1] - 1 };
  const m = /^#\/(learn|visualizer|guide)(?:\/(\w+))?/.exec(hash);
  if (!m) return { page: 'home' };
  if (m[1] === 'learn') return { page: 'learn', stage: Math.max(0, Math.min(STAGES.length - 1, (parseInt(m[2], 10) || 1) - 1)) };
  return { page: m[1], section: m[2] };
}
function loadPassed() {
  try { const p = JSON.parse(localStorage.getItem(STORE)); if (p && Array.isArray(p.passed)) return p.passed.filter(i => i < STAGES.length); } catch (e) { /* no storage */ }
  return [];
}
function initialTheme() {
  try { const t = localStorage.getItem(THEME); if (t === 'light' || t === 'dark') return t; } catch (e) { /* ignore */ }
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function App() {
  const [route, setRoute] = useState(() => parse(window.location.hash));
  const [passed, setPassed] = useState(loadPassed);
  const [theme, setTheme] = useState(initialTheme);
  const glossary = useRef(null);
  const unlocked = ALL ? STAGES.length - 1 : Math.min(STAGES.findIndex((_, i) => !passed.includes(i)) < 0 ? STAGES.length - 1 : STAGES.findIndex((_, i) => !passed.includes(i)), STAGES.length - 1);

  useEffect(() => {
    const on = () => setRoute(parse(window.location.hash));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  useEffect(() => { try { localStorage.setItem(STORE, JSON.stringify({ passed })); } catch (e) { /* ignore */ } }, [passed]);
  useEffect(() => { document.documentElement.dataset.theme = theme; try { localStorage.setItem(THEME, theme); } catch (e) { /* ignore */ } }, [theme]);
  useEffect(() => {
    if (route.page === 'guide' && route.section) { const el = document.getElementById(route.section); if (el) { el.scrollIntoView(); return; } }
    window.scrollTo(0, 0);
  }, [route.page, route.stage]); // eslint-disable-line

  // a locked stage in the address bar sends the learner to the first open one
  const stage = route.page === 'learn' ? Math.min(route.stage, unlocked) : 0;
  const goStage = i => { window.location.hash = `#/learn/${i + 1}`; };
  const complete = i => setPassed(p => (p.includes(i) ? p : [...p, i]));
  const doneCount = passed.length;
  const navLink = (href, page, text) => <a href={href} aria-current={route.page === page ? 'page' : undefined}>{text}</a>;

  return (
    <>
      <a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main').focus(); }}>Skip to content</a>
      <header className="topbar">
        <div className="container topbar-inner">
          <a className="brand" href="#/"><Logo /><span>Spanwise</span></a>
          <nav className="topnav" aria-label="Main">
            {navLink(`#/learn/${unlocked + 1}`, 'learn', 'Course')}
            {navLink('#/visualizer', 'visualizer', 'Visualizer')}
            {navLink('#/guide', 'guide', 'Guide')}
          </nav>
          <div className="topbar-tools">
            <div className="progress-mini" aria-label={`${doneCount} of ${STAGES.length} stages complete`}>
              <div className="track"><div style={{ width: `${doneCount / STAGES.length * 100}%` }} /></div>{doneCount}/{STAGES.length}
            </div>
            <button className="btn sm ghost" onClick={() => glossary.current.showModal()}><Icon name="book" /> <span className="hide-sm">Glossary</span></button>
            <button className="btn sm icon ghost" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
            </button>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} style={{ outline: 'none' }}>
        {route.page === 'home' && <Landing passed={passed} />}
        {route.page === 'learn' && <Learn cur={stage} passed={passed} unlocked={unlocked} onComplete={complete} go={goStage} />}
        {route.page === 'visualizer' && <Visualizer />}
        {route.page === 'guide' && <Guide />}
      </main>
      <footer className="site-footer">
        <div className="container">
          <span>Spanwise · CENG383 Project II. Every key, queue and tree on this site is computed by our Prim implementation, <code>src/core/prim.js</code>.</span>
          <span>Colour-blind-safe palette · keyboard: <kbd>Tab</kbd> <kbd>Enter</kbd> <kbd>←</kbd> <kbd>→</kbd> <kbd>P</kbd></span>
        </div>
      </footer>
      <Glossary ref={glossary} stage={route.page === 'learn' ? stage : STAGES.length - 1} />
    </>
  );
}
