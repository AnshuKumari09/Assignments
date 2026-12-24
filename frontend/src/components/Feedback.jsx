
import { useState } from 'react'

const AREAS = ['communication', 'consent', 'dignity']

export default function Feedback({ result, seconds, again }) {
  const [show, setShow] = useState(false)

  const f = result?.feedback || {}

  const scores = AREAS
    .map(a => Number(f[a]?.score))
    .filter(n => Number.isFinite(n) && n >= 0 && n <= 100)

  const overall = scores.length
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : '–'

const renderList = items => {
  if (!Array.isArray(items) || items.length === 0) {
    return <p>No specific observations recorded.</p>
  }

  return (
    <ul>
      {items.map((item, i) => (
        <li key={i}>
          {typeof item === 'string' ? (
            item
          ) : item && typeof item === 'object' ? (
            <>
              {item.behavior && <strong>{item.behavior}</strong>}
              {item.quote && <p>Student said: "{item.quote}"</p>}
              {item.explanation && <p>{item.explanation}</p>}
              {item.suggestion && (
                <p><strong>Suggestion:</strong> {item.suggestion}</p>
              )}
            </>
          ) : String(item ?? '')}
        </li>
      ))}
    </ul>
  )
}

  return (
    <section className="feedback-page">
      <h1>Session completed</h1>

      <p>
        Duration: {Math.ceil(seconds / 60)} min.
        Scores are AI estimates for practice, not an assessment.
      </p>

      <div className="grid">
        <div className="card">
          <b>Overall score</b>
          <div className="score">{overall}</div>
        </div>

        {AREAS.map(area => (
          <div className="card" key={area}>
            <b className="cap">{area}</b>

            <div className="score">
              {f[area]?.score ?? '–'}
            </div>

            <progress
              max="100"
              value={Number(f[area]?.score) || 0}
            />

            <h4>Strengths</h4>
            {renderList(f[area]?.strengths)}

            <h4>Areas to improve</h4>
            {renderList(f[area]?.improvements)}
          </div>
        ))}
      </div>

      <div className="grid">
        <div className="card good">
          <b>What you did well</b>
          {renderList(f.did_well)}
        </div>

        <div className="card bad">
          <b>Areas to improve</b>
          {renderList(f.improve)}
        </div>

        <div className="card">
          <b>Try next time</b>
          <p>{f.try_next || 'Keep practising empathetic communication.'}</p>
        </div>
      </div>

      {f.overall_summary && (
        <div className="card">
          <h3>Overall feedback</h3>
          <p>{f.overall_summary}</p>
        </div>
      )}

      <div className="row">
        <button onClick={() => setShow(!show)}>
          {show ? 'Hide transcript' : 'View transcript'}
        </button>

        <button className="primary" onClick={again}>
          Practice again
        </button>
      </div>

      {show && result?.transcript?.map(([who, line], i) => (
        <p key={i}>
          <b>{who}:</b> {line}
        </p>
      ))}
    </section>
  )
}
