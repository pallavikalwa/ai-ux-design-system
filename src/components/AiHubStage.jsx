import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, RotateCcw, Send, Sparkles } from 'lucide-react'
import { useQuickAiStore as store } from '../store/useQuickAiStore'
import { prepareTurn } from '../lib/ai-session'
import { ask, breakfast, refine } from '../lib/assistant'
import { ITEMS_BY_ID, formatINR } from '../data/items'
import SmartReview from './SmartReview'
import './assistant.css'
import AssistantMedia from './AssistantMedia'

const modes = { offline: 'Offline Demo', live: 'Live AI', sample: 'Sample Input' }

export default function AiHubStage({ active, onBack, onBag }) {
  const session = store(s => s.sessionContext)
  const [mode, setMode] = useState('offline')
  const [draft, setDraft] = useState('')
  const [source, setSource] = useState('text')
  const [generation, setGeneration] = useState(0)
  const [messages, setMessages] = useState([])
  const [proposal, setProposal] = useState(null)
  const [confirmed, setConfirmed] = useState(false)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const request = useRef(null)
  const retry = useRef(null)
  const heading = useRef(null)
  const latest = useRef(null)

  function togglePantry(id) {
    const pantry = session.pantryItems
    const pantryItems = pantry.includes(id) ? pantry.filter(p => p !== id) : [...pantry, id]
    store.setState({ sessionContext: { ...session, pantryItems } })
    if (proposal?.source !== 'image') setProposal(null)
  }

  function cancel() {
    request.current?.abort()
    request.current = null
    setBusy('')
  }

  function discardRequest() {
    cancel()
    retry.current = null
    setError('')
  }

  useEffect(() => {
    if (active) heading.current?.focus()
    else discardRequest()
    return () => request.current?.abort()
  }, [active])

  useEffect(() => {
    if (active && (messages.length || error)) latest.current?.scrollIntoView({ block: 'nearest' })
  }, [messages, error])

  function reset(next) {
    cancel()
    retry.current = null
    setMode(next)
    setConfirmed(false)
    setGeneration(n => n + 1)
    setSource('text')
    setDraft('')
    setMessages([])
    setError('')
    setProposal(null)
    store.getState().clearSessionContext()
    heading.current?.focus()
  }

  async function send(text, source = 'text', image) {
    if (request.current) return
    const controller = new AbortController()
    request.current = controller
    retry.current = () => send(text, source, image)
    setConfirmed(false)
    setError('')
    setProposal(null)
    setBusy('Checking your request…')
    const timers = [
      setTimeout(() => setBusy('Still working…'), 5000),
      setTimeout(() => setBusy('Keep waiting?'), 15000),
      setTimeout(() => {
        cancel()
        setError('Request timed out.')
      }, 30000),
    ]
    controller.signal.onabort = () => timers.forEach(clearTimeout)
    try {
      const preferences = {}
      const budget = text.match(/(?:under\s*₹?|budget(?: of)?\s*₹?|₹)\s*([\d,]+(?:\.\d{1,2})?)/i)
      if (budget) preferences.budget = Math.round(Number(budget[1].replaceAll(',', '')) * 100)
      const diet = text.toLowerCase().match(/\b(vegan|vegetarian|gluten.free|dairy.free|nut.free)\b/g)
      if (diet) preferences.dietaryPrefs = [...new Set([...session.dietaryPrefs, ...diet])]
      if (/for two/i.test(text)) preferences.peopleCount = 2
      const people = text.match(/for (\d+) (?:people|persons)/i)
      if (people) preferences.peopleCount = Number(people[1])
      const turn = prepareTurn(store, source, preferences)
      const result = await ask({ mode, source, text, image, context: turn.context, signal: controller.signal })
      if (controller.signal.aborted) return
      if (!turn.accept(result)) throw Error('Cart or conversation changed. Try again.')
      setMessages(old => [...old.slice(-5), { text, source, result }])
      if (!result.clarification && result.intent !== 'clarify') {
        setProposal({ result, revision: turn.context.cartRevision, source })
      }
      retry.current = null
      if (!image) {
        setDraft('')
        setSource('text')
      }
    } catch (err) {
      if (!controller.signal.aborted) setError(err.message)
    } finally {
      timers.forEach(clearTimeout)
      if (request.current === controller) cancel()
    }
  }

  if (!active) return null
  return <section className="assistant">
    <header>
      <button aria-label="Back" onClick={onBack}><ArrowLeft /></button>
      <button onClick={() => reset(mode)}><RotateCcw size={18} />New conversation</button>
    </header>
    <div className="ai-grid">
      <aside>
        <h1 tabIndex={-1} ref={heading}><Sparkles /> Ask QuickAI</h1>
        <div className="ai-modes" role="group" aria-label="Assistant mode">
          {Object.entries(modes).map(([id, label]) =>
            <button key={id} aria-pressed={mode === id} onClick={() => mode !== id && reset(id)}>{label}</button>)}
        </div>
        <p>{mode === 'offline' ? 'Local catalogue examples. No AI or uploads.' :
          'AI is disabled in this build. When enabled, Gemini receives your input, recent context and cart. Data may be retained and reviewed. Avoid personal details.'}</p>
        <small>Changing mode starts a new conversation.</small>
        {session.history.length > 0 && <div className="ai-plan">
          <strong>Shopping plan</strong>
          <p>{session.peopleCount} {session.peopleCount === 1 ? 'person' : 'people'}
            {session.budget && ' · ' + formatINR(session.budget) + ' including fees'}</p>
          <p>Pantry · {session.pantryItems.map(id => ITEMS_BY_ID[id].name).join(', ') || 'Nothing selected'}</p>
          {session.dietaryPrefs.length > 0 && <p>Preferences · {session.dietaryPrefs.join(', ')}. Check labels before buying.</p>}
          {!busy && mode === 'offline' && <button aria-pressed={session.pantryItems.includes('bread')}
            onClick={() => togglePantry('bread')}>I have bread</button>}
        </div>}
      </aside>
      <div className="ai-chat">
        <h2>{messages.length ? modes[mode] : 'What’s on your list?'}</h2>
        <div role="log" aria-label="Conversation">
          {messages.map(({ text, source, result }, i) => <article key={i}>
            <strong>{source} · {text}</strong>
            <p>{result.clarification || result.message}</p>
            {result.items.filter(i => source === 'image' || !session.pantryItems.includes(i.productId))
              .map(i => ITEMS_BY_ID[i.productId].name).join(' · ')}
          </article>)}
        </div>
        <div ref={latest}>
          {proposal && <SmartReview proposal={proposal} onPantry={togglePantry}
            onDismiss={() => setProposal(null)} onDone={() => { setProposal(null); setConfirmed(true) }} />}
          {confirmed && <div role="status">Bag updated. <button onClick={onBag}>View bag</button></div>}
          {error && <div role="alert">{error} {retry.current && <button onClick={() => retry.current()}>Retry</button>}</div>}
        </div>
        {busy ? <div className="ai-progress" role="status">{busy}
          {busy === 'Keep waiting?' && <button onClick={() => setBusy('Still working…')}>Continue</button>}
          <button onClick={discardRequest}>Cancel</button>
        </div> : <>
          <div className="ai-actions">
            <button onClick={() => send(breakfast, 'voice')}>Example transcript · Breakfast for two under ₹300</button>
            <button onClick={() => send('Paneer rice bowl')}>Paneer rice bowl</button>
            {session.history.length > 0 && <button onClick={() => send(refine)}>{refine}</button>}
          </div>
          {mode !== 'offline' && <AssistantMedia key={generation} mode={mode}
            onTranscript={text => { setDraft(text); setSource('voice') }}
            onImage={file => send('Which ingredients do I already have?', 'image', file)} />}
          {mode !== 'sample' && <form onSubmit={e => { e.preventDefault(); send(draft.trim(), source) }}>
            <input aria-label="Shopping request" maxLength={500} value={draft} placeholder="Type a request…" onChange={e => setDraft(e.target.value)} />
            <button className="btn-ai" aria-label="Send request" disabled={!draft.trim()}><Send size={20} /></button>
          </form>}
        </>}
      </div>
    </div>
  </section>
}
