import { useState } from 'react'
import { ITEMS, ITEMS_BY_ID, formatINR } from '../data/items'
import { useQuickAiStore as store } from '../store/useQuickAiStore'

export default function ImageCandidates({ detection, proposal, onChoose, onDismiss }) {
  const [manual, setManual] = useState('')
  const revision = store(s => s.cartRevision)
  const cart = store(s => s.cart)
  const stale = detection.revision !== revision || (proposal && proposal.revision !== revision)
  const ids = manual ? [manual] : detection.candidates
  return <section className="ai-card" aria-label="Photo matches">
    <h3>{detection.candidates.length ? 'Possible matches' : 'Choose a product'}</h3>
    {stale ? <p role="alert">Cart changed. Please send a new photo.</p> : <>
      <p>Your proposal stays unchanged until you choose an action.</p>
      <label>Choose from the catalogue
        <select value={manual} onChange={event => setManual(event.target.value)}>
          <option value="">{detection.candidates.length ? 'Show photo matches' : 'Select a product'}</option>
          {ITEMS.map(item => <option key={item.id} value={item.id}>{item.name} · {item.unit}</option>)}
        </select>
      </label>
      {ids.map(id => {
        const item = ITEMS_BY_ID[id]
        const change = proposal?.operations.find(op => op.productId === id || op.replaceWithProductId === id)
        const canAdd = (!change || change.op === 'add') && (cart[id] || 0) + (change?.quantity || 0) < item.stock
        return <div className="ai-line" role="group" aria-label={item.name} key={id}>
          <strong>{item.name} · {item.unit} · {formatINR(item.price)}</strong>
          {!item.stock && <p>Out of stock</p>}
          <div className="ai-actions">
            <button disabled={!canAdd} onClick={() => onChoose(id, true)}>Add to proposal</button>
            <button onClick={() => onChoose(id, false)}>Already have it</button>
          </div>
        </div>
      })}
    </>}
    <button onClick={onDismiss}>Dismiss photo matches</button>
  </section>
}
