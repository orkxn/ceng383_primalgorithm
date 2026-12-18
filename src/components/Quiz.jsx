import { useEffect, useRef, useState } from 'react';

// Multiple-choice checks. Every wrong option carries an explanation ("why"), not just "wrong".
// questions: [{ q: html, hint?: html, options: [{ text: html, correct?: true, why: html }] }]
function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const Html = ({ html, as: Tag = 'span', ...rest }) => <Tag {...rest} dangerouslySetInnerHTML={{ __html: html }} />;
const KEYS = 'ABCDE';

export default function Quiz({ questions, onDone, title = 'Question' }) {
  const [qs] = useState(() => questions.map(q => ({ ...q, options: shuffle(q.options) })));
  const [qi, setQi] = useState(0);
  const [wrong, setWrong] = useState([]);       // option indexes, in the order they were tried
  const [right, setRight] = useState(-1);
  const [hint, setHint] = useState(false);
  const mistakes = useRef(0);
  const nextBtn = useRef(null);
  const q = qs[qi], last = qi === qs.length - 1;

  useEffect(() => { if (right >= 0 && last && onDone) onDone(mistakes.current); }, [right]); // eslint-disable-line
  useEffect(() => { if (right >= 0 && !last && nextBtn.current) nextBtn.current.focus(); }, [right, last]);

  const choose = i => {
    if (right >= 0 || wrong.includes(i)) return;
    if (q.options[i].correct) setRight(i);
    else { mistakes.current++; setWrong(w => [...w, i]); }
  };
  const lastWrong = wrong.length ? q.options[wrong[wrong.length - 1]] : null;

  return (
    <div className="quiz">
      <div className="quiz-head">{title} {qi + 1} of {qs.length}</div>
      <div className="quiz-steps" aria-hidden="true">{qs.map((_, i) => <i key={i} className={i < qi || (i === qi && right >= 0) ? 'on' : ''} />)}</div>
      <Html as="p" className="q" html={q.q} />
      <div className="opts" role="group" aria-label="Answers">
        {q.options.map((o, i) => (
          <button key={`${qi}-${i}`} className={`opt${right === i ? ' right' : ''}${wrong.includes(i) ? ' wrong' : ''}`}
                  disabled={right >= 0 || wrong.includes(i)} onClick={() => choose(i)}>
            <span className="key" aria-hidden="true">{KEYS[i]}</span><Html html={o.text} />
          </button>
        ))}
      </div>
      <div role="status" aria-live="polite">
        {right >= 0 && (
          <div className="fb good">
            <b>Correct.</b> <Html html={q.options[right].why || ''} />
            {!last && <div><button ref={nextBtn} className="btn primary sm" onClick={() => { setQi(qi + 1); setWrong([]); setRight(-1); setHint(false); }}>Next question</button></div>}
          </div>
        )}
        {right < 0 && lastWrong && <div className="fb bad"><b>Not quite.</b> <Html html={lastWrong.why || ''} /> Try another answer.</div>}
      </div>
      {q.hint && right < 0 && (
        hint ? <Html as="div" className="fb hint-box" html={`<b>Hint.</b> ${q.hint}`} />
             : <p style={{ marginTop: 10 }}><button className="btn linklike" onClick={() => setHint(true)}>Show a hint</button></p>
      )}
    </div>
  );
}
