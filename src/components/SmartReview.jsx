import ProductImage from './ProductImage'
import CartPairs from './CartPairs'
import { useId, useState } from 'react'
import { Minus, Plus, ShoppingBag } from 'lucide-react'
import { ITEMS_BY_ID, findAlternatives, formatINR } from '../data/items'
import { budgetOption, reviewCart } from '../lib/smart-cart'
import { useQuickAiStore as store } from '../store/useQuickAiStore'

export default function SmartReview({ onOpenProduct, proposal, onEditCart, onChangeBudget, onDone, onDismiss, setOps }) {
  const detailId = useId()
  const { operations: ops, revision } = proposal
  const session = store(s => s.sessionContext)
  const cart = store(s => s.cart)
  const current = store(s => s.cartRevision)
  const [failed, setFailed] = useState(false)

  if (current !== revision || failed) return <p role="alert">Cart or prices changed. Request a new suggestion.</p>

  let review, problem
  try {
    review = reviewCart(cart, ops, session)
  } catch (error) {
    problem = error.message
  }
  if (!ops.length && !review?.over) return <p>No new items to add. Check your pantry or try another request.</p>
  const blocked = new Set([...session.pantryItems, ...Object.keys(cart),
    ...ops.flatMap(op => [op.productId, op.replaceWithProductId])])
  const smaller = review?.over ? budgetOption(cart, ops, session) : []
  function confirm() {
    if (!store.getState().confirmProposal({ revision, operations: ops, session, quote: review.quote, confirmed: true })) {
      setFailed(true)
    } else onDone()
  }
  return <div className="ai-card mission-review" role="region" aria-label="Proposed basket">
    <h3><ShoppingBag size={20} /> Proposed basket</h3>
    <p>Nothing changes in your cart until you confirm.</p>
    {ops.map((op, index) => {
      const key = op.op === 'replace' ? 'replaceWithProductId' : 'productId'
      const item = ITEMS_BY_ID[op[key]]
      const alternatives = findAlternatives(item.id).filter(p => !blocked.has(p.id) && p.stock >= op.quantity)
      const update = change => setOps(ops.map(o => o === op ? { ...op, ...change } : o))
      const max = op.op === 'remove' ? cart[item.id] || 0 : item.stock - (cart[item.id] || 0)
      return <div className="ai-line" key={index}>
        <div className="ai-product">
          <button id={detailId + index} aria-label={'View ' + item.name} onClick={() => onOpenProduct(item)}><ProductImage alt="" src={item.image} emoji={item.emoji} className="size-16" /></button>
          <div>
            <label className="flex min-h-11 cursor-pointer items-center" htmlFor={detailId + index}><strong>{op.op === 'replace' ? 'Replace ' + ITEMS_BY_ID[op.productId].name + ' with' :
              op.op === 'remove' ? 'Remove' : 'Add'} {item.name}</strong></label>
            <p>{item.unit} · {formatINR(item.price)} each · {item.stock} in stock</p>
            {proposal.matchedNames?.[item.id] && <p className="text-xs text-[var(--color-text-secondary)]">
              Matched “{proposal.matchedNames[item.id]}” by {item.name.toLowerCase() === proposal.matchedNames[item.id] ? 'product name' : 'catalogue keyword'}
            </p>}
          </div>
        </div>
        <div className="ai-actions">
          <button aria-label={'Decrease ' + item.name} disabled={op.quantity <= 1}
            onClick={() => update({ quantity: op.quantity - 1 })}><Minus size={16} /></button>
          <b>{op.quantity}</b>
          <button aria-label={'Increase ' + item.name} disabled={op.quantity >= max}
            onClick={() => update({ quantity: op.quantity + 1 })}><Plus size={16} /></button>
          <strong>{formatINR(item.price * op.quantity)}</strong>
          <button aria-label={'Skip ' + item.name} onClick={() => setOps(ops.filter(o => o !== op))}>Skip</button>
        </div>
        {op.op !== 'remove' && alternatives.length > 0 && <select aria-label={'Alternatives for ' + item.name}
          value="" onChange={e => update({ [key]: e.target.value })}>
          <option value="" disabled>Swap for another item…</option>
          {alternatives.map(p => <option key={p.id} value={p.id}>{p.name} · {formatINR(p.price)}</option>)}
        </select>}
      </div>
    })}
    {review && !review.over && <CartPairs editing blocked={blocked} budget={session.budget}
      lines={Object.entries(review.next).map(([id, qty]) => ({ item: ITEMS_BY_ID[id], qty }))}
      ids={ops.filter(op => op.op === 'add').map(op => op.productId)}
      onSelect={item => setOps([...ops, { op: 'add', productId: item.id, quantity: 1 }])} />}
    <div aria-live="polite">
      {problem || <>
        <Breakdown review={review} budget={session.budget} additionsOnly={ops.every(op => op.op === 'add')} />
        {review.over && <div className="ai-actions mt-3">
          <button onClick={onEditCart}>Edit current cart</button>
          <button onClick={onChangeBudget}>Change budget</button>
        </div>}
        {smaller.length > 0 && <button onClick={() => setOps(smaller)}>Review smaller basket within budget</button>}
      </>}
    </div>
    <div className="ai-actions">
      <button className="ai-confirm" disabled={!ops.length || !review || review.over} onClick={confirm}>Confirm cart changes</button>
      <button onClick={onDismiss}>Dismiss</button>
    </div>
  </div>
}

function Breakdown({ review, budget, additionsOnly }) {
  const { bill, existing, change, over } = review
  const rows = [
    ['Existing cart subtotal', formatINR(existing)],
    [additionsOnly ? 'Proposed additions subtotal' : 'Net proposed changes',
      (change < 0 ? '−' : '+') + formatINR(Math.abs(change))],
    ['Delivery fee', formatINR(bill.delivery)],
  ]
  return <div className="grid gap-2 tabular-nums">
    <dl className="grid gap-2">
      {rows.map(([label, amount]) => <div key={label} className="flex flex-wrap justify-between gap-x-2">
        <dt>{label}</dt>{' '}<dd className="font-semibold">{amount}</dd>
      </div>)}
    </dl>
    <p className="border-t border-[var(--color-border)] pt-2 text-lg font-bold">Combined cart total {formatINR(bill.total)}</p>
    <p className={over ? 'font-semibold text-[var(--color-error)]' : 'font-semibold text-[var(--color-deep-forest)]'}>
      {budget === null ? 'No budget set' : over
        ? <>Over budget by {formatINR(bill.total - budget)} · Limit {formatINR(budget)} including fees</>
        : <>{formatINR(budget - bill.total)} remaining within {formatINR(budget)} budget</>}
    </p>
  </div>
}
