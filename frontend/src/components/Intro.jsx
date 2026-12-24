
export default function Intro({ start, busy, status }) {
  return (
    <section className="intro-page">

      <div className="intro-content">

        <span className="pill">
          Caregiver Training Simulator
        </span>

        <h1>Morning with Margaret</h1>

        <p className="intro-subtitle">
          A realistic conversation to practise compassionate
          communication, personal care and consent.
        </p>

        <div className="intro-profile card">
          <img
            src="/margaret.jpg"  
            alt="Illustration of Margaret"
          />

          <div>
            <h2>Meet Margaret</h2>
            <p>
              Margaret is an 82-year-old fictional care home
              resident. She is reluctant to shower this morning.
            </p>
            <span className="pill">Fictional training scenario</span>
          </div>
        </div>

        <div className="card objectives">
          <h2>Your learning objectives</h2>

          <ul>
            <li>Build trust and establish rapport.</li>
            <li>Listen to Margaret's concerns.</li>
            <li>Respect her choices and ongoing consent.</li>
            <li>Protect her privacy, comfort and dignity.</li>
          </ul>
        </div>

        <div className="intro-reminder">
          <b>Remember:</b>
          <p>
            Your goal is not to persuade Margaret to shower.
            Your goal is to understand her preferences and
            provide respectful, person-centred care.
          </p>
        </div>

        <button
          className="primary start-btn"
          onClick={start}
          disabled={busy}
        >
          {busy ? 'Preparing session...' : 'Start conversation →'}
        </button>

        {status && <p role="alert" className="error-message">{status}</p>}

      </div>
    </section>
  )
}
