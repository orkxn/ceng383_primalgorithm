import { useState } from 'react';
import { Html } from './Quiz.jsx';
import Icon from './Icon.jsx';

// Small teaching building blocks shared by all stages.

// What the learner will be able to do after the stage.
export const Goal = ({ children }) => (
  <aside className="goal" aria-label="Learning goals">
    <div className="goal-title">In this stage you will learn to</div>
    <ul>{children}</ul>
  </aside>
);

// Summary at the end of a stage.
export const Recap = ({ children }) => (
  <aside className="recap" aria-label="Summary">
    <div className="recap-title">Remember</div>
    <ul>{children}</ul>
  </aside>
);

export const Callout = ({ kind = '', title, children }) => (
  <div className={`callout ${kind}`}>{title && <b>{title} </b>}{children}</div>
);

// A "think first" prompt that reveals an answer on click (active recall, no grading).
export function Think({ q, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="think">
      <div className="think-q"><span className="tag">Think first</span>{q}</div>
      {open && <div className="think-ans">{children}</div>}
      <button className="btn linklike" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide the answer' : 'Show the answer'}</button>
    </div>
  );
}

export const Check = ({ children, title = 'Check your understanding' }) => (
  <section className="check" aria-label={title}><h3><Icon name="check" size={18} />{title}</h3>{children}</section>
);

// Term with a tooltip; the glossary (top bar) lists all of them.
export const Term = ({ children, def }) => <dfn className="term" title={def}>{children}</dfn>;

export { Html };
