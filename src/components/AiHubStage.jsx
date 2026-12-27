import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, RotateCcw, Send, History } from 'lucide-react'
import { useQuickAiStore as store } from '../store/useQuickAiStore'
import { prepareTurn, validateSuggestion } from '../lib/ai-session'
import { ask, breakfast, refine } from '../lib/assistant'
import { ITEMS, ITEMS_BY_ID, formatINR } from '../data/items'
import { catalogueMatch, listWithoutBudget, pantryRemoval, parsePaise, readBudget, removalTarget } from '../lib/catalogue-match'
import SmartReview from './SmartReview'
import ImageCandidates from './ImageCandidates'
import { proposedChanges } from '../lib/smart-cart'
import './assistant.css'
import AssistantMedia from './AssistantMedia'

const modes = { catalogue: 'Catalogue Match', offline: 'Offline Demo', live: 'Live AI', sample: 'Sample Input' }

export default function AiHubStage({ active, onBrowse, onShop, onBack, onBag, onOpenProduct }) {
  const session = store(s => s.sessionContext)
  const [mode, setMode] = useState('catalogue')
  const lastOrder = store(s => s.orders[0])
  const input = useRef(null)
  const [draft, setDraft] = useState('')
  const budgetInput = useRef(null)
  const editingCart = useRef(null)
  const [budgetOpen, setBudgetOpen] = useState(false)
  const [guidance, setGuidance] = useState('')
  const [limit, setLimit] = useState('')
  const [limitInvalid, setLimitInvalid] = useState(false)
  const [statedPeople, setStatedPeople] = useState(null)
  const [source, setSource] = useState('text')
  const [generation, setGeneration] = useState(0)
  const [messages, setMessages] = useState([])
  const [proposal, setProposal] = useState(null)
  const [detection, setDetection] = useState(null)
  const [confirmed, setConfirmed] = useState(false)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [offerMatch, setOfferMatch] = useState(null)
  const [matching, setMatching] = useState(false)
  const catalogue = mode === 'catalogue' || matching
  const request = useRef(null)
  const sequence = useRef(0)
  const retry = useRef(null)
  const heading = useRef(null)
  const latest = useRef(null)

  function editLimit(field) {
    setLimit(field.value)
    const budget = field.value === '' ? null : parsePaise(field.value)
    const invalid = !field.validity.valid || budget === undefined || (budget !== null && (budget <= 0 || budget > 10000000))
    setLimitInvalid(invalid)
    if (catalogue) setProposal(null)
    if (!invalid) store.setState({ sessionContext: { ...session, budget } })
  }

  function changeBudget() {
    if (!catalogue) setBudgetOpen(true)
    requestAnimationFrame(() => {
      budgetInput.current?.focus()
      budgetInput.current?.scrollIntoView({ block: 'center' })
    })
  }

  function editCart() {
    editingCart.current = { proposal, lastOrder }
    onBag()
  }

  function togglePantry(id) {
    const pantry = session.pantryItems
    const pantryItems = pantry.includes(id) ? pantry.filter(p => p !== id) : [...pantry, id]
    store.setState({ sessionContext: { ...session, pantryItems } })
    setProposal(null)
  }

  function chooseCandidate(productId, add) {
    const { cartRevision, sessionContext } = store.getState()
    if (sessionContext !== session || detection.revision !== cartRevision ||
        (proposal && proposal.revision !== cartRevision)) return
    const operations = proposal?.operations || []
    const pantry = session.pantryItems.filter(id => id !== productId)
    let next
    if (add) {
      const line = operations.find(op => op.productId === productId)
      next = line ? operations.map(op => op === line ? { ...op, quantity: op.quantity + 1 } : op)
        : [...operations, { op: 'add', productId, quantity: 1 }]
    } else {
      pantry.push(productId)
      next = operations.filter(op => op.op === 'remove' || (op.replaceWithProductId || op.productId) !== productId)
    }
    store.setState({ sessionContext: { ...session, pantryItems: pantry } })
    setProposal(next.length ? { key: ++sequence.current, revision: cartRevision, operations: next } : null)
    const remaining = detection.candidates.filter(id => id !== productId)
    setDetection(remaining.length && remaining.length < detection.candidates.length
      ? { ...detection, candidates: remaining } : null)
  }

  function cancel() {
    request.current?.abort()
    request.current = null
    setBusy('')
  }

  function discardRequest() {
    setOfferMatch(null)
    cancel()
    retry.current = null
    setError('')
  }

  useEffect(() => {
    if (active) {
      heading.current?.focus()
      const edit = editingCart.current
      editingCart.current = null
      // Only an explicit cart edit may re-quote the same proposed additions.
      if (edit && edit.proposal === proposal && edit.lastOrder === lastOrder &&
          proposal.operations.every(op => op.op === 'add')) {
        setProposal({ ...proposal, key: ++sequence.current, revision: store.getState().cartRevision })
      }
    } else discardRequest()
    return () => request.current?.abort()
  }, [active])

  useEffect(() => {
    if (active && (messages.length || error)) latest.current?.scrollIntoView({ block: 'nearest' })
  }, [messages, error])

  function reset(next) {
    setBudgetOpen(false)
    setGuidance('')
    setLimit('')
    setLimitInvalid(false)
    setStatedPeople(null)
    setDetection(null)
    setMatching(false)
    setOfferMatch(null)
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

  async function send(text, source = 'text', image, local = false, sampleImage = false) {
    if (request.current) return
    if (catalogue && image) return
    local = local || catalogue
    const controller = new AbortController()
    request.current = controller
    retry.current = null
    setOfferMatch(null)
    const resend = () => send(text, source, image, local, sampleImage)
    setConfirmed(false)
    setError('')
    setDetection(null)
    setGuidance('')
    setBusy('Checking your request…')
    const timers = [
      setTimeout(() => setBusy('Still working…'), 5000),
      setTimeout(() => setBusy('Keep waiting?'), 15000),
      setTimeout(() => {
        cancel()
        retry.current = resend
        if (mode === 'live') setOfferMatch(source)
        setError('Request timed out. Try again.')
      }, 30000),
    ]
    controller.signal.onabort = () => timers.forEach(clearTimeout)
    try {
      const preferences = {}
      const owned = !image && pantryRemoval(text)
      if (owned && !session.pantryItems.includes(owned)) preferences.pantryItems = [...session.pantryItems, owned]
      const budget = readBudget(text)
      if (budget !== undefined) {
        if (!budget || budget > 10000000) throw Error('Enter a budget above ₹0 and up to ₹1,00,000.')
        preferences.budget = budget
      }
      const diet = text.toLowerCase().match(/\b(vegan|vegetarian|gluten.free|dairy.free|nut.free)\b/g)
      if (diet) preferences.dietaryPrefs = [...new Set([...session.dietaryPrefs, ...diet])]
      if (/for two/i.test(text)) preferences.peopleCount = 2
      const people = text.match(/for (\d+) (?:people|persons)/i)
      if (people) preferences.peopleCount = Number(people[1])
      const turn = prepareTurn(store, source, preferences, proposal)
      const target = !image && !local && mode === 'live' && removalTarget(text, turn.context)
      if (target === 'ambiguous') throw Error('Remove from the proposed basket or your actual cart? Please specify which.')
      const match = local ? catalogueMatch(text, turn.context) : null
      if (match?.unsupportedMission) {
        setProposal(null)
        setGuidance(match.suggestion.message)
        input.current?.focus()
        return
      }
      const result = local ? match.suggestion : await ask({ mode: sampleImage ? 'sample' : mode, source, text, image, context: turn.context, signal: controller.signal })
      if (controller.signal.aborted) return
      if (!turn.accept(result, target)) throw Error('Cart or conversation changed. Try again.')
      if (preferences.peopleCount) setStatedPeople(preferences.peopleCount)
      if (budget !== undefined) {
        setLimit(String(budget / 100))
        setLimitInvalid(false)
      }
      setMessages(old => [...old.slice(-5), { text, source, result, local, aisle: match?.aisle, offline: mode === 'offline' }])
      if (image) {
        setDetection({ ...result, revision: turn.context.cartRevision })
      } else if (!result.clarification && result.intent !== 'clarify') {
        setProposal({ key: ++sequence.current, revision: turn.context.cartRevision, matchedNames: match?.matchedNames,
          operations: proposedChanges(result, turn.context.session) })
      } else if (local) setProposal(null)
      retry.current = null
      if (image) setGeneration(n => n + 1)
      if (!image) {
        if (!local) setDraft('')
        else if (budget !== undefined) setDraft(listWithoutBudget(draft))
        setSource('text')
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        retry.current = err.retryable ? resend : null
        if (mode === 'live' && err.catalogue) setOfferMatch(source)
        setError(err.message)
      }
    } finally {
      timers.forEach(clearTimeout)
      if (request.current === controller) cancel()
    }
  }

  function startMatch() {
    discardRequest()
    setMatching(true)
    if (offerMatch !== 'image' && draft.trim()) send(draft.trim(), source, undefined, true)
    else input.current?.focus()
  }

  function compose(text, origin = 'text') {
    if (catalogue) {
      setProposal(null)
      setConfirmed(false)
    }
    retry.current = null
    setError('')
    setOfferMatch(null)
    setSource(origin)
    setGuidance('')
    setDraft(text)
    input.current?.focus()
  }

  function repeatOrder() {
    setOfferMatch(null)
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
    setProposal({ key: ++sequence.current, operations: proposedChanges(result, session), revision: store.getState().cartRevision })
    setMessages(old => [...old.slice(-5), { text: 'Repeat my order', source: 'Order history', result, offline: mode === 'offline' }])
  }

  function choose(next) {
    discardRequest()
    setMatching(false)
    setMode(next)
    setGeneration(n => n + 1)
  }

  if (!active) return null
  const budgetField = <label>Budget in ₹ (optional)
    <input ref={budgetInput} type="number" id="mission-budget" min="0.01" max="100000" step="0.01" inputMode="decimal"
      value={limit} placeholder="No limit" aria-invalid={limitInvalid} onChange={event => editLimit(event.target)} />
  </label>
  const budgetWarning = limitInvalid && <p role="alert">Enter ₹0.01 to ₹1,00,000 with up to two decimal places.</p>
  return <section className="assistant">
    <header>
      <button className="size-11 shrink-0" aria-label="Back" onClick={onBack}><ArrowLeft /></button>
      <h1 tabIndex={-1} ref={heading}>Shopping Mission</h1>
      <button className="ai-new" aria-label="New conversation" onClick={() => reset('catalogue')}><RotateCcw size={16} />Reset</button>
    </header>
    <div className="ai-chat">
      {mode === 'catalogue' && <p className="ai-plan text-sm font-semibold text-[var(--color-ai-indigo)]">
        Catalogue Match available · Live AI and photo recognition unavailable in this demo
      </p>}
      {import.meta.env.DEV && <details>
        <summary>Development tools</summary>
        <div className="ai-actions">
          {Object.entries(modes).map(([id, label]) =>
            <button key={id} aria-pressed={mode === id} onClick={() => choose(id)}>{label}</button>)}
          {mode === 'sample' && <button onClick={() => send(breakfast, 'voice')}>Sample breakfast</button>}
        </div>
      </details>}
      {!catalogue && !messages.length && mode !== 'sample' &&
        <button disabled={!!busy} onClick={() => compose(breakfast)}>Plan a meal</button>}
        {!catalogue && session.history.length > 0 && <div className="ai-plan">
          <strong>Mission context</strong>
          <p>{statedPeople && statedPeople + (statedPeople === 1 ? ' person' : ' people')}
            {session.budget && (statedPeople ? ' · ' : '') + formatINR(session.budget) + ' including fees'}</p>
          <p>Pantry · {session.pantryItems.map(id => ITEMS_BY_ID[id].name).join(', ') || 'Nothing selected'}</p>
          {session.dietaryPrefs.length > 0 && <p>Preferences · {session.dietaryPrefs.join(', ')}. Check labels before buying.</p>}
          {!busy && mode === 'offline' && session.history.some(turn => turn.productIds.includes('bread')) && <button aria-pressed={session.pantryItems.includes('bread')}
            onClick={() => togglePantry('bread')}>I have bread</button>}
        </div>}
        <div className="ai-composer">
          {matching && <div className="ai-actions mb-2">
            <strong>Catalogue Match · Local text only</strong>
            <button disabled={!!busy} onClick={() => { setMatching(false); discardRequest() }}>Return to assistant</button>
          </div>}
          <fieldset disabled={!!busy}>
            {catalogue && <form className="mission-form" onSubmit={event => {
              event.preventDefault()
              const list = draft.trim().split(/\n+/).map(line => line.trim()).filter(Boolean).join(', ')
              if (list) send(list, source, undefined, true)
            }}>
              <label htmlFor="mission-list" className="font-bold text-lg">Shopping list</label>
              <p id="mission-hint">Match product names or keywords with pack quantities. Separate items with commas or Shift + Enter.</p>
              <textarea id="mission-list" ref={input} rows={3} maxLength={500} value={draft}
                aria-label="Shopping request" aria-describedby={guidance ? 'mission-guidance' : 'mission-hint'} placeholder="e.g., 2 milk, 1 brown bread, 6 eggs"
                onKeyDown={event => {
                  if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault()
                    event.currentTarget.form.requestSubmit()
                  }
                }} onChange={event => compose(event.target.value, source)} />
              {guidance && <p role="alert" id="mission-guidance">{guidance}</p>}
              <div className="mission-fields">
                {budgetField}
                <label>Already at home
                  <select value="" onChange={event => togglePantry(event.target.value)}>
                    <option value="" disabled>Exclude an item</option>
                    {ITEMS.filter(item => !session.pantryItems.includes(item.id)).map(item =>
                      <option key={item.id} value={item.id}>{item.name}</option>)}
                  </select>
                </label>
              </div>
              {budgetWarning}
              {session.pantryItems.length > 0 && <div className="ai-actions">Excluded
                {session.pantryItems.map(id => <button type="button" key={id} onClick={() => togglePantry(id)}
                  aria-label={'Include ' + ITEMS_BY_ID[id].name}>{ITEMS_BY_ID[id].name} ×</button>)}
              </div>}
              <p>Budget includes your current cart and delivery.</p>
              <button type="submit" className="btn-ai" aria-label="Send request" disabled={!draft.trim() || limitInvalid}>Review basket</button>
            </form>}
            {!catalogue && budgetOpen && <div className="mission-fields">{budgetField}{budgetWarning}</div>}
            {lastOrder && mode !== 'sample' && <button onClick={repeatOrder}><History size={18} />Repeat my order</button>}
            {mode !== 'offline' && <AssistantMedia key={generation} mode={catalogue ? 'catalogue' : mode}
              onDescribe={() => input.current?.focus()}
              onTranscript={text => compose(text, 'voice')}
              onClear={() => { retry.current = null; setOfferMatch(null); setError('') }}
              onImage={(file, sampleImage) => send('Identify groceries in this photo', 'image', file, false, sampleImage)} />}
            {!catalogue && mode !== 'sample' && <form onSubmit={e => { e.preventDefault(); send(draft.trim(), source, undefined, matching) }}>
              <input ref={input} aria-label="Shopping request" maxLength={500} value={draft} placeholder="Message QuickAI"
                onChange={e => compose(e.target.value, source)} />
              <button className="btn-ai" aria-label="Send request" disabled={!draft.trim()}><Send size={20} /></button>
            </form>}
          </fieldset>
          <div className="ai-choice">
            {mode === 'offline' ? <>
              <span>Offline · Local catalogue only. No AI or uploads.</span>
              <button disabled={!!busy} onClick={() => choose('catalogue')}>Return to assistant</button>
            </> : catalogue ? <span>Local matching only. Photos stay here. Speech may use browser services.</span> : <>
              <span>Speech may use browser services. AI may retain inputs and shopping context. Avoid personal details.</span>
            </>}
          </div>
        </div>
        <div role="log" aria-label="Conversation">
          {(catalogue ? messages.slice(-1) : messages).map(({ text, source, result, local, aisle, offline }, i) => <article key={i}>
            <strong>{local && 'Catalogue Match · '}{offline && 'Offline · '}{source} · {text}</strong>
            {source === 'image' ? <p>{result.status === 'unclear' ? 'The photo is unclear. Try another photo or select a product.'
              : result.status === 'no_match' ? 'No catalogue match. Choose a product manually.'
                : 'Possible matches: ' + result.candidates.map(id => ITEMS_BY_ID[id].name).join(', ')}</p>
              : <p>{result.clarification || result.message}</p>}
            {aisle && <button onClick={() => onBrowse(aisle)}>Browse {aisle}</button>}
            {source !== 'image' && result.items.filter(i => !session.pantryItems.includes(i.productId))
              .map(i => ITEMS_BY_ID[i.productId].name).join(' · ')}
          </article>)}
        </div>
        <div ref={latest}>
          {detection && <ImageCandidates detection={detection} proposal={proposal}
            onChoose={chooseCandidate} onDismiss={() => setDetection(null)} />}
          {proposal && !busy && !error && !limitInvalid && <SmartReview key={proposal.key} onOpenProduct={onOpenProduct} proposal={proposal}
            onEditCart={editCart} onChangeBudget={changeBudget}
            setOps={operations => setProposal({ ...proposal, operations })}
            onDismiss={() => setProposal(null)}
            onDone={() => { setDetection(null); setProposal(null); setDraft(''); setConfirmed(true) }} />}
          {confirmed && <div role="status">Cart updated. <button onClick={onBag}>View cart</button></div>}
          {error && <div role="alert">{error}
            {offerMatch && <p className="mt-2 text-[var(--color-text-secondary)]">Catalogue Match checks typed product names and pack counts locally. It cannot read photos.</p>}
            <div className="ai-actions mt-2">
              {offerMatch && <button className="border border-current text-[var(--color-ai-indigo)]" onClick={startMatch}>Use Catalogue Match</button>}
              <button className="btn-ai" onClick={onShop}>Continue Shopping</button>
              {retry.current && <button onClick={() => retry.current()}>Retry</button>}
            </div></div>}
        </div>
        {busy && <div className="ai-progress" role="status">{busy}
          {busy === 'Keep waiting?' && <button onClick={() => setBusy('Still working…')}>Continue</button>}
          <button onClick={discardRequest}>Cancel</button>
        </div>}
        {session.history.length > 0 && mode !== 'sample' && !catalogue && !busy &&
          <button disabled={!!busy} onClick={() => compose(refine)}>{refine}</button>}
    </div>
  </section>
}
