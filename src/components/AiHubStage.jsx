import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, RotateCcw, Send, Sparkles, CookingPot, Wallet, Search, History } from 'lucide-react'
import { useQuickAiStore as store } from '../store/useQuickAiStore'
import { prepareTurn, validateSuggestion } from '../lib/ai-session'
import { ask, breakfast, refine } from '../lib/assistant'
import { ITEMS_BY_ID, formatINR } from '../data/items'
import SmartReview from './SmartReview'
import './assistant.css'
import AssistantMedia from './AssistantMedia'

const modes = { offline: 'Offline Demo', live: 'Live AI', sample: 'Sample Input' }

export default function AiHubStage({ active, onShop, onBack, onBag, onOpenProduct }) {
  const session = store(s => s.sessionContext)
  const [mode, setMode] = useState('live')
  const lastOrder = store(s => s.orders[0])
  const input = useRef(null)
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
    retry.current = null
    const resend = () => send(text, source, image)
    setConfirmed(false)
    setError('')
    setProposal(null)
    setBusy('Checking your request…')
    const timers = [
      setTimeout(() => setBusy('Still working…'), 5000),
      setTimeout(() => setBusy('Keep waiting?'), 15000),
      setTimeout(() => {
        cancel()
        retry.current = resend
        setError('Request timed out. Try again.')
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
      setMessages(old => [...old.slice(-5), { text, source, result, offline: mode === 'offline' }])
      if (!result.clarification && result.intent !== 'clarify') {
        setProposal({ result, revision: turn.context.cartRevision, source })
      }
      retry.current = null
      if (image) setGeneration(n => n + 1)
      if (!image) {
        setDraft('')
        setSource('text')
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        retry.current = err.retryable ? resend : null
        setError(err.message)
      }
    } finally {
      timers.forEach(clearTimeout)
      if (request.current === controller) cancel()
    }
  }

  function compose(text, origin = 'text') {
    retry.current = null
    setError('')
    setSource(origin)
    setDraft(text)
    input.current?.focus()
  }

  function repeatOrder() {
    retry.current = null
    if (!lastOrder?.items?.length) return setError('No previous order yet. Find a product to get started.')
    const items = lastOrder.items.filter(line => ITEMS_BY_ID[line.productId]?.stock >= line.quantity)
      .map(({ productId, quantity }) => ({ productId, quantity }))
    if (!items.length) return setError('Your previous items are unavailable. Try another product.')
    const result = validateSuggestion({
      intent: 'build_cart', items, operations: [], clarification: null,
      message: items.length === lastOrder.items.length ? 'Review these items at current prices.' : 'Unavailable items were left out. Review current prices.',
    })
    setError('')
    setProposal({ result, source: 'text', revision: store.getState().cartRevision })
    setMessages(old => [...old.slice(-5), { text: 'Repeat my order', source: 'Order history', result, offline: mode === 'offline' }])
  }

  function choose(next) {
    discardRequest()
    setMode(next)
    setGeneration(n => n + 1)
  }

  if (!active) return null
  return <section className="assistant">
    <header>
      <button className="size-11 shrink-0" aria-label="Back" onClick={onBack}><ArrowLeft /></button>
      <h1 tabIndex={-1} ref={heading}>Ask QuickAI</h1>
      <button className="ai-new" aria-label="New conversation" onClick={() => reset('live')}><RotateCcw size={16} />New Conversation</button>
    </header>
    <div className="ai-chat">
      {import.meta.env.DEV && <details>
        <summary>Development tools</summary>
        <div className="ai-actions">
          {Object.entries(modes).map(([id, label]) =>
            <button key={id} aria-pressed={mode === id} onClick={() => choose(id)}>{label}</button>)}
          {mode === 'sample' && <button onClick={() => send(breakfast, 'voice')}>Sample breakfast</button>}
        </div>
      </details>}
      {!messages.length && <div className="ai-welcome">
        <Sparkles size={32} aria-hidden="true" />
        <h2>What's on your list?</h2>
        <p>Shop smarter with your voice, camera or a simple message.</p>
        <div className="ai-suggestions">
          <button disabled={!!busy} onClick={() => compose(breakfast)}><CookingPot />Plan a meal</button>
          <button disabled={!!busy} onClick={() => compose('Milk and bread under ₹200')}><Wallet />Shop on a budget</button>
          <button disabled={!!busy} onClick={() => compose('Find ')}><Search />Find a product</button>
          <button disabled={!!busy} onClick={repeatOrder}><History />Repeat my order</button>
        </div>
      </div>}
        {session.history.length > 0 && <div className="ai-plan">
          <strong>Shopping plan</strong>
          <p>{session.peopleCount} {session.peopleCount === 1 ? 'person' : 'people'}
            {session.budget && ' · ' + formatINR(session.budget) + ' including fees'}</p>
          <p>Pantry · {session.pantryItems.map(id => ITEMS_BY_ID[id].name).join(', ') || 'Nothing selected'}</p>
          {session.dietaryPrefs.length > 0 && <p>Preferences · {session.dietaryPrefs.join(', ')}. Check labels before buying.</p>}
          {!busy && mode === 'offline' && session.history.some(turn => turn.productIds.includes('bread')) && <button aria-pressed={session.pantryItems.includes('bread')}
            onClick={() => togglePantry('bread')}>I have bread</button>}
        </div>}
        <div role="log" aria-label="Conversation">
          {messages.map(({ text, source, result, offline }, i) => <article key={i}>
            <strong>{offline && 'Offline · '}{source} · {text}</strong>
            <p>{result.clarification || result.message}</p>
            {result.items.filter(i => source === 'image' || !session.pantryItems.includes(i.productId))
              .map(i => ITEMS_BY_ID[i.productId].name).join(' · ')}
          </article>)}
        </div>
        <div ref={latest}>
          {proposal && <SmartReview onOpenProduct={onOpenProduct} proposal={proposal} onPantry={togglePantry}
            onDismiss={() => setProposal(null)} onDone={() => { setProposal(null); setConfirmed(true) }} />}
          {confirmed && <div role="status">Bag updated. <button onClick={onBag}>View bag</button></div>}
          {error && <div role="alert">{error}
            <div className="ai-actions mt-2">
              <button className="btn-ai" onClick={onShop}>Continue Shopping</button>
              {retry.current && <button onClick={() => retry.current()}>Retry</button>}
            </div></div>}
        </div>
        {busy && <div className="ai-progress" role="status">{busy}
          {busy === 'Keep waiting?' && <button onClick={() => setBusy('Still working…')}>Continue</button>}
          <button onClick={discardRequest}>Cancel</button>
        </div>}
        {session.history.length > 0 && mode !== 'sample' && !busy &&
          <button disabled={!!busy} onClick={() => compose(refine)}>{refine}</button>}
        <div className="ai-composer">
          <fieldset disabled={!!busy}>
            {mode !== 'offline' && <AssistantMedia key={generation} mode={mode}
              onTranscript={text => compose(text, 'voice')}
              onClear={() => { retry.current = null; setError('') }}
              onImage={file => send('Which ingredients do I already have?', 'image', file)} />}
            {mode !== 'sample' && <form onSubmit={e => { e.preventDefault(); send(draft.trim(), source) }}>
              <input ref={input} aria-label="Shopping request" maxLength={500} value={draft} placeholder="Message QuickAI"
                onChange={e => compose(e.target.value, source)} />
              <button className="btn-ai" aria-label="Send request" disabled={!draft.trim()}><Send size={20} /></button>
            </form>}
          </fieldset>
          <div className="ai-choice">
            {mode === 'offline' ? <>
              <span>Offline · Local catalogue only. No AI or uploads.</span>
              <button disabled={!!busy} onClick={() => choose('live')}>Return to assistant</button>
            </> : <>
              <span>Speech may use browser services. AI may retain inputs and shopping context. Avoid personal details.</span>
            </>}
          </div>
        </div>
    </div>
  </section>
}
