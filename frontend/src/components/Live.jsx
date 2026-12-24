
import { useState } from 'react'

export default function Live(p) {
  const [text, setText] = useState('')

  const off = p.busy || p.paused || p.stopped

  const state = p.stopped
    ? 'Role-play stopped'
    : p.paused
      ? 'Session paused'
      : p.mic.recording
        ? 'Listening to you...'
        : p.busy
          ? 'Margaret is thinking...'
          : p.speaking
            ? 'Margaret is speaking...'
            : 'Ready to listen'

  const talk = () => {
    if (p.mic.recording) return p.mic.stop()
    p.interrupt()
    p.mic.start()
  }

  const submit = e => {
    e.preventDefault()

    if (!off && !p.mic.recording && text.trim()) {
      p.send({ text })
      setText('')
    }
  }

  const time = `${Math.floor(p.seconds / 60)}:${String(
    p.seconds % 60
  ).padStart(2, '0')}`

  return (
    <section className="live">

      <div className="profile">
        <img src="/margaret.jpg" alt="Margaret" />

        <h2>Margaret</h2>
        <p>Age 82 · Care home resident</p>

        <div className="card">
          <b>Her concerns</b>
          <ul>
            <li>Feels cold</li>
            <li>Worries about slipping</li>
            <li>Feels embarrassed</li>
          </ul>
        </div>

        <button
          className="help-btn"
          onClick={p.help}
          disabled={p.stopped || p.busy}
        >
          I need help
        </button>
      </div>

      <div className="conversation">

        <div className="session-header">
          <span className="pill">Session {time}</span>
          <span className="status-text" aria-live="polite">
            {state}
          </span>
        </div>

        <div className="chat" aria-live="polite">
          {p.messages.map((m, i) => (
            <div
              key={i}
              className={m.who === 'You' ? 'msg me' : 'msg'}
              ref={
                i === p.messages.length - 1
                  ? el => el?.scrollIntoView({ block: 'nearest' })
                  : null
              }
            >
              <b>{m.who}</b>
              <p>{m.text}</p>

              {m.audio && (
                <button
                  aria-label="Play message again"
                  onClick={() => p.replay(m)}
                  disabled={p.mic.recording || p.paused}
                >
                  🔊
                </button>
              )}
            </div>
          ))}
        </div>

        <div className={`mic ${p.mic.recording ? 'recording' : ''}`}>
          <button
            className="primary"
            onClick={talk}
            disabled={off}
            aria-label={p.mic.recording ? 'Stop recording' : 'Start recording'}
          >
            {p.mic.recording ? '■' : '🎤'}
          </button>

          <b>{state}</b>

          <small>
            {p.mic.recording
              ? 'Tap the button when you finish speaking.'
              : 'Speak naturally with Margaret.'}
          </small>
        </div>

        {p.status && (
          <p className="error-message" role="alert">
            {p.status}
          </p>
        )}

        <form onSubmit={submit}>
          <input
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Or type your response here..."
            aria-label="Type to Margaret"
            disabled={off || p.mic.recording}
          />

          <button
            className="primary"
            disabled={off || p.mic.recording || !text.trim()}
          >
            Send
          </button>
        </form>

        <div className="row">
          <button
            onClick={p.pause}
            disabled={p.busy || p.stopped}
          >
            {p.paused ? 'Resume' : 'Pause'}
          </button>

          <button
            onClick={p.interrupt}
            disabled={!p.speaking}
          >
            Interrupt
          </button>

          {p.stopped ? (
            <button onClick={p.home}>Back home</button>
          ) : (
            <button
              className="danger"
              onClick={p.end}
              disabled={p.busy}
            >
              End session
            </button>
          )}
        </div>

      </div>
    </section>
  )
}
