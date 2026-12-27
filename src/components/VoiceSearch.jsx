import { useEffect, useRef, useState } from 'react'
import { Mic } from 'lucide-react'

export function useSpeech(onTranscript) {
  const active = useRef(null)
  const [status, setStatus] = useState('')
  const [issue, setIssue] = useState(false)

  function cancel() {
    const recognition = active.current
    active.current = null
    recognition?.abort()
    setStatus('')
    setIssue(false)
  }

  useEffect(() => () => {
    const recognition = active.current
    active.current = null
    recognition?.abort()
  }, [])

  function recover(message) {
    cancel()
    setStatus(message)
    setIssue(true)
  }

  function start() {
    cancel()
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Recognition) return recover('Speech is unsupported here. Type your request instead.')
    try {
      const recognition = new Recognition()
      active.current = recognition
      recognition.lang = 'en-IN'
      setStatus('Waiting for microphone access…')
      recognition.onstart = () => {
        if (active.current === recognition) setStatus('Listening…')
      }
      recognition.onresult = event => {
        if (active.current !== recognition) return
        const text = event.results[0]?.[0]?.transcript?.trim()
        if (!text) return recover('No speech detected. Try again or type.')
        cancel()
        onTranscript(text)
        setStatus('Review or edit your transcript.')
      }
      recognition.onerror = event => {
        if (active.current !== recognition) return
        recover(['not-allowed', 'service-not-allowed'].includes(event.error)
          ? 'Microphone denied. Allow microphone access in your browser’s site settings, then retry or type below.'
          : event.error === 'no-speech' ? 'No speech detected. Try again or type.' : 'Speech unavailable. Type instead.')
      }
      recognition.onend = () => {
        if (active.current === recognition) recover('No speech detected. Try again or type.')
      }
      recognition.start()
    } catch {
      recover('Microphone unavailable. Check site permissions or type below.')
    }
  }

  function stop() {
    try {
      setStatus('Finishing transcript…')
      active.current?.stop()
    } catch {
      recover('Speech unavailable. Type instead.')
    }
  }
  return { start, stop, cancel, status, issue, listening: !!active.current }
}

export default function VoiceSearch({ onSearch }) {
  const dialog = useRef(null)
  const [term, setTerm] = useState('')
  const speech = useSpeech(setTerm)
  function close() {
    speech.cancel()
    dialog.current.close()
  }
  return <>
    <button type="button" aria-label="Voice search" title="Voice search" aria-haspopup="dialog"
      onClick={() => { setTerm(''); dialog.current.showModal(); speech.start() }}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[var(--color-ai-lavender)] text-[var(--color-ai-indigo)]">
      <Mic className="h-4 w-4" />
    </button>
    <dialog ref={dialog} aria-label="Voice search" onCancel={speech.cancel} className="ai-sheet">
      <form className="grid gap-3 text-sm" onSubmit={event => {
        event.preventDefault()
        if (!speech.listening && term.trim()) { close(); onSearch(term.trim()) }
      }}>
        <h2 className="text-lg font-bold">Voice search</h2>
        <p role="status">{speech.status}</p>
        <label>Search transcript
          <input className="mt-1 block min-h-12 w-full rounded-xl border border-[var(--color-text-secondary)] px-3"
            type="text" maxLength={500} readOnly={speech.listening} value={term} onChange={e => setTerm(e.target.value)} />
        </label>
        {speech.listening ? <button type="button" className="btn-emerald min-h-11" onClick={speech.stop}>Stop listening</button>
          : <>
            <button type="submit" disabled={!term.trim()} className="btn-emerald min-h-11">Search catalogue</button>
            <button type="button" className="min-h-11" onClick={speech.start}>Retry voice</button>
          </>}
        <button type="button" className="min-h-11" onClick={close}>Cancel</button>
      </form>
    </dialog>
  </>
}
