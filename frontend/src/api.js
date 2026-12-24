export async function post(path, data = {}) {
  const body = new FormData()
  Object.entries(data).forEach(([k, v]) => body.append(k, v))
  const res = await fetch(`/api/${path}`, { method: 'POST', body })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.detail || 'Cannot reach the backend. Is uvicorn running?')
  return json
}

let player
export function stopAudio() {
  if (player) {
    player.onended = null
    player.pause()
    player.currentTime = 0
  }
  speechSynthesis.cancel()
}
export function play({ audio, reply }, onState = () => {}) {
  stopAudio()
  const done = () => onState(false)
  onState(true)
  if (!audio) {
    const u = new SpeechSynthesisUtterance(reply)
    u.onend = u.onerror = done
    return speechSynthesis.speak(u)
  }
  player = new Audio(`data:audio/wav;base64,${audio}`)
  player.onended = done
  player.play().catch(done)
}