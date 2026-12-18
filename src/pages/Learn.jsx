import { useEffect, useRef } from 'react';
import Icon from '../components/Icon.jsx';
import { STAGES } from './stages.js';

// The course: a stage list on the left (locked until the previous check is passed)
// and the current stage on the right.
export default function Learn({ cur, passed, unlocked, onComplete, go }) {
  const s = STAGES[cur], Stage = s.C;
  const done = passed.includes(cur);
  const doneCount = passed.filter(i => i < STAGES.length).length;
  const head = useRef(null);
  useEffect(() => { if (head.current) head.current.focus({ preventScroll: true }); }, [cur]);

  return (
    <div className="container course">
      <nav className="course-nav" aria-label="Course stages">
        <div className="label">Course</div>
        <ol>
          {STAGES.map((st, i) => (
            <li key={st.title}>
              <button disabled={i > unlocked} aria-current={i === cur ? 'step' : undefined} className={passed.includes(i) ? 'done' : ''} onClick={() => go(i)}>
                <span className="n">{passed.includes(i) ? <Icon name="check" size={12} /> : i + 1}</span>
                <span>{st.title}</span>
                {i > unlocked && <Icon name="lock" size={13} className="muted" />}
              </button>
            </li>
          ))}
        </ol>
        <div className="meter">{doneCount} of {STAGES.length} complete<div className="track"><div style={{ width: `${doneCount / STAGES.length * 100}%` }} /></div></div>
      </nav>

      <article className="stage">
        <header className="stage-head">
          <div className="kicker">Stage {cur + 1} of {STAGES.length}</div>
          <h1 ref={head} tabIndex={-1} style={{ outline: 'none' }}>{s.title}</h1>
          <p>{s.blurb}</p>
        </header>
        <div className="stage-body">
          <Stage key={cur} onDone={() => onComplete(cur)} />
        </div>
        {done && (
          <div className="passed" role="status">
            <span><Icon name="check" size={18} /><b>Stage {cur + 1} complete.</b></span>
            {cur + 1 < STAGES.length
              ? <button className="btn primary" onClick={() => go(cur + 1)}>Continue to stage {cur + 2}: {STAGES[cur + 1].title} <Icon name="arrow" /></button>
              : <a className="btn primary" href="#/visualizer">Try the visualizer <Icon name="arrow" /></a>}
          </div>
        )}
        <div className="stage-foot">
          {cur > 0 ? <button className="btn ghost" onClick={() => go(cur - 1)}><Icon name="back" /> {STAGES[cur - 1].title}</button> : <span />}
          {cur + 1 < STAGES.length && (
            <button className="btn ghost" disabled={cur + 1 > unlocked} onClick={() => go(cur + 1)} title={cur + 1 > unlocked ? 'Pass the check of this stage first' : ''}>
              {STAGES[cur + 1].title} {cur + 1 > unlocked ? <Icon name="lock" /> : <Icon name="arrow" />}
            </button>
          )}
        </div>
      </article>
    </div>
  );
}
