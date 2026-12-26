import { useState } from 'react'
import { Minus, Plus, ShoppingBag } from 'lucide-react'
import { ITEMS_BY_ID, findAlternatives, formatINR } from '../data/items'
import { budgetOption, projectCart, proposedChanges } from '../lib/smart-cart'
import { useQuickAiStore as store } from '../store/useQuickAiStore'

export default function SmartReview({ onOpenProduct, proposal, onDone, onPantry, onDismiss }) {
  const { result, revision, source } = proposal
  const session = store(s => s.sessionContext)
  const cart = store(s => s.cart)
  const current = store(s => s.cartRevision)
  const [ops, setOps] = useState(() => proposedChanges(result, session))
  const [failed, setFailed] = useState(false)

  if (current !== revision || failed) return <p role="alert">Bag or prices changed. Request a new suggestion.</p>
  if (source === 'image') return <div className="ai-card">
    <h3>{result.items.length > 1 ? 'Select the pantry matches' : 'Already at home?'}</h3>
    {!result.items.length && <p>No clear match. Retake the photo or type a product.</p>}
    {result.items.map(({ productId }) => <button key={productId}
      aria-pressed={session.pantryItems.includes(productId)}
      onClick={() => onPantry(productId)}>{ITEMS_BY_ID[productId].name}</button>)}
    <p>Selected items stay out of new suggestions. Your bag is unchanged.</p>
  </div>
  if (!ops.length) return <p>No new items to add. Check your pantry or try another request.</p>

  let review, problem
  try {
    review = projectCart(cart, ops, session)
  } catch (error) {
    problem = error.message
  }
  const smaller = review?.over ? budgetOption(cart, ops, session) : []
  function confirm() {
    if (!store.getState().confirmProposal({ revision, operations: ops, session, quote: review.quote, confirmed: true })) {
      setFailed(true)
    } else onDone()
  }
  return <div className="ai-card">
    <h3><ShoppingBag size={20} /> Review changes</h3>
    {ops.map((op, index) => {
      const key = op.op === 'replace' ? 'replaceWithProductId' : 'productId'
      const item = ITEMS_BY_ID[op[key]]
      const alternatives = findAlternatives(item.id).filter(p => !session.pantryItems.includes(p.id) &&
        !ops.some(o => o.productId === p.id || o.replaceWithProductId === p.id))
      const update = change => setOps(ops.map(o => o === op ? { ...op, ...change } : o))
      const max = op.op === 'remove' ? cart[item.id] || 0 : item.stock - (cart[item.id] || 0)
      return <div className="ai-line" key={index}>
        <div className="ai-product">
          <button aria-label={'View ' + item.name} onClick={() => onOpenProduct(item)}><img alt="" src={item.image} width="64" height="64" /></button>
          <div>
            <button onClick={() => onOpenProduct(item)}><strong>{op.op === 'replace' ? 'Replace ' + ITEMS_BY_ID[op.productId].name + ' with' :
              op.op === 'remove' ? 'Remove' : 'Add'} {item.name}</strong></button>
            <p>{item.unit} · {formatINR(item.price)} each · {item.stock} in stock</p>
          </div>
        </div>
        <div className="ai-actions">
          <button aria-label={'Decrease ' + item.name} disabled={op.quantity <= 1}
            onClick={() => update({ quantity: op.quantity - 1 })}><Minus size={16} /></button>
          <b>{op.quantity}</b>
          <button aria-label={'Increase ' + item.name} disabled={op.quantity >= max}
            onClick={() => update({ quantity: op.quantity + 1 })}><Plus size={16} /></button>
          <strong>{formatINR(item.price * op.quantity)}</strong>
          <button onClick={() => setOps(ops.filter(o => o !== op))}>Skip</button>
        </div>
        {op.op !== 'remove' && alternatives.length > 0 && <select aria-label={'Alternatives for ' + item.name}
          value="" onChange={e => update({ [key]: e.target.value, quantity: 1 })}>
          <option value="" disabled>Swap for another item…</option>
          {alternatives.map(p => <option key={p.id} value={p.id}>{p.name} · {formatINR(p.price)}</option>)}
        </select>}
      </div>
    })}
    <div aria-live="polite">
      {problem || <>
        <p>Bag subtotal {formatINR(review.bill.subtotal)} · Delivery {formatINR(review.bill.delivery)}</p>
        <h3>Bag total {formatINR(review.bill.total)}</h3>
        {session.budget !== null && <p>{review.over ? 'Over budget. Adjust items.' : 'Within budget.'} Limit {formatINR(session.budget)} including fees.</p>}
        {smaller.length > 0 && <button onClick={() => setOps(smaller)}>Review smaller basket within budget</button>}
      </>}
    </div>
    <div className="ai-actions">
      <button className="ai-confirm" disabled={!review || review.over} onClick={confirm}>Confirm bag changes</button>
      <button onClick={onDismiss}>Dismiss</button>
    </div>
  </div>
}
