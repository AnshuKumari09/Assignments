import { useEffect, useRef, useState } from 'react'

export default function useRecorder(onAudio, onError) {
  const [recording, setRecording] = useState(false)

  const recorderRef = useRef(null)
  const streamRef = useRef(null)
  const timerRef = useRef(null)
  const cancelledRef = useRef(false)

  // Keep the latest callbacks without recreating the recorder.
  const onAudioRef = useRef(onAudio)
  const onErrorRef = useRef(onError)

  onAudioRef.current = onAudio
  onErrorRef.current = onError

  function releaseStream(stream) {
    stream?.getTracks().forEach(track => track.stop())

    if (streamRef.current === stream) {
      streamRef.current = null
    }
  }

  function clearTimer() {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }

  function stop() {
    const recorder = recorderRef.current

    if (recorder && recorder.state !== 'inactive') {
      recorder.stop()
    }
  }

  function cancel() {
    cancelledRef.current = true
    clearTimer()

    const recorder = recorderRef.current

    if (recorder && recorder.state !== 'inactive') {
      recorder.stop()
    } else {
      releaseStream(streamRef.current)
      recorderRef.current = null
      setRecording(false)
    }
  }

  async function start() {
    if (recorderRef.current?.state === 'recording') return

    try {
      cancelledRef.current = false

      if (!navigator.mediaDevices?.getUserMedia ||
          typeof MediaRecorder === 'undefined') {
        throw new Error('Audio recording is not supported in this browser.')
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true
      })

      // User may have cancelled while permission was being requested.
      if (cancelledRef.current) {
        releaseStream(stream)
        return
      }

      streamRef.current = stream

      const mimeTypes = [
        'audio/webm;codecs=opus',
        'audio/mp4',
        'audio/webm'
      ]

      const mimeType = mimeTypes.find(type =>
        MediaRecorder.isTypeSupported(type)
      )

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream)

      const chunks = []

      recorderRef.current = recorder

      recorder.ondataavailable = event => {
        if (event.data && event.data.size > 0) {
          chunks.push(event.data)
        }
      }

      recorder.onstop = () => {
        clearTimer()
        releaseStream(stream)

        if (recorderRef.current === recorder) {
          recorderRef.current = null
        }

        setRecording(false)

        // Never upload audio after cancellation.
        if (cancelledRef.current || chunks.length === 0) return

        const type = recorder.mimeType || mimeType || 'audio/webm'
        const extension = type.includes('mp4') ? 'mp4' : 'webm'

        const audioFile = new File(
          chunks,
          `recording.${extension}`,
          { type }
        )

        onAudioRef.current?.(audioFile)
      }

      recorder.onerror = () => {
        cancelledRef.current = true
        clearTimer()
        releaseStream(stream)
        recorderRef.current = null
        setRecording(false)

        onErrorRef.current?.('Recording failed. Please try again.')
      }

      recorder.start()
      setRecording(true)

      // Automatically stop before the 30-second STT limit.
      timerRef.current = setTimeout(() => {
        stop()
      }, 28000)

    } catch (error) {
      cancelledRef.current = true
      clearTimer()
      releaseStream(streamRef.current)
      recorderRef.current = null
      setRecording(false)

      onErrorRef.current?.(
        error.name === 'NotAllowedError'
          ? 'Microphone blocked. Allow microphone access in your browser, or type instead.'
          : error.message || 'Unable to start recording. Please try again.'
      )
    }
  }

  // Stop recording and release microphone when component unmounts.
  useEffect(() => {
    return () => {
      cancelledRef.current = true
      clearTimer()

      const recorder = recorderRef.current

      if (recorder && recorder.state !== 'inactive') {
        recorder.stop()
      }

      releaseStream(streamRef.current)
      recorderRef.current = null
    }
  }, [])

  return {
    recording,
    start,
    stop,
    cancel
  }
}