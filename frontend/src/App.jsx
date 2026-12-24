import { useEffect, useRef, useState } from 'react'
import { play, post, stopAudio } from './api.js'
import useRecorder from './hooks/useRecorder.js'
import Intro from './components/Intro.jsx'
import Live from './components/Live.jsx'
import Feedback from './components/Feedback.jsx'

export default function App() {
  const [screen, setScreen] = useState('intro')
  const [messages, setMessages] = useState([])
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [paused, setPaused] = useState(false)
  const [stopped, setStopped] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [result, setResult] = useState(null)
  const session = useRef(null)
  const halted = useRef(false)

  useEffect(() => {
    if (screen !== 'live' || paused || stopped) return
    const t = setInterval(() => setSeconds(s => s + 1), 1000)
    return () => clearInterval(t)
  }, [screen, paused, stopped])

  async function run(task) {
    setBusy(true); setStatus('')
    try { await task() } catch (e) { setStatus(e.message) }
    setBusy(false)
  }
  const say = (who, d) => {
    setMessages(m => [...m, { who, text: d.reply, audio: d.audio }])
    play(d, setSpeaking)
  }
  const trainer = d => { halted.current = true; setStopped(true); say('Trainer support', d) }

  const start = () => run(async () => {
    const d = await post('start')
    session.current = d.session; halted.current = false
    setMessages([]); setSeconds(0); setPaused(false); setStopped(false); setScreen('live')
    say('Margaret', d)
  })
  const send = data => run(async () => {
    const d = await post('turn', { session: session.current, ...data })
    if (halted.current) return
    if (d.heard) setMessages(m => [...m, { who: 'You', text: d.heard }])
    d.distressed ? trainer(d) : say('Margaret', d)
  })
  const mic = useRecorder(audio => send({ audio }), setStatus)

  const help = async () => {
    halted.current = true; mic.cancel(); stopAudio()
    try { trainer(await post('help', { session: session.current })) }
    catch { setStopped(true); setStatus('Please stop and speak with your trainer now.') }
  }
  const end = () => {
    mic.cancel(); stopAudio(); setSpeaking(false)
    run(async () => {
      const d = await post('end', { session: session.current })
      setResult(d); setScreen('feedback')
    })
  }
  const pause = () => { mic.cancel(); stopAudio(); setSpeaking(false); setPaused(p => !p) }
  const interrupt = () => { stopAudio(); setSpeaking(false) }
  const home = () => { mic.cancel(); stopAudio(); setScreen('intro'); setStatus('') }

  return (
    <div className="shell">
      <aside><h2>♡ CareSkills</h2><button onClick={home}>Home</button><p>Better care. Brighter lives.</p></aside>
      <main>
        {screen === 'intro' && <Intro start={start} busy={busy} status={status} />}
        {screen === 'live' && <Live {...{ messages, status, busy, speaking, paused, stopped, seconds, mic, send, help, end, pause, interrupt, home }} replay={m => play({ audio: m.audio, reply: m.text }, setSpeaking)} />}
        {screen === 'feedback' && <Feedback result={result} seconds={seconds} again={start} />}
      </main>
    </div>
  )
}