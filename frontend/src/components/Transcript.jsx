export default function Transcript({ messages }) {
  return (
    <div aria-live="polite">
      {messages.map((m, i) => (
        <p key={i} className={m.me ? 'msg me' : 'msg'}><strong>{m.who}:</strong> {m.text}</p>
      ))}
    </div>
  )
}
