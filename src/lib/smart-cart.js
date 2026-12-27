import { ITEMS_BY_ID, computeBill } from '../data/items'
import { validOperations, validItems } from './ai-session'

export function projectCart(cart, operations, session) {
  if (!operations?.length) throw Error('Choose a valid set of changes.')
  return reviewCart(cart, operations, session)
}

// An empty edit can display the current bill, but projectCart never authorizes it.
export function reviewCart(cart, operations, session) {
  if (!validOperations(operations)) throw Error('Choose a valid set of changes.')
  const next = { ...cart }
  for (const { op, productId, replaceWithProductId, quantity } of operations) {
    if (op !== 'add') {
      if (!(next[productId] >= quantity)) throw Error('Not enough in the cart to remove.')
      next[productId] -= quantity
      if (!next[productId]) delete next[productId]
    }
    if (op !== 'remove') {
      const id = replaceWithProductId || productId
      if (session.pantryItems.includes(id)) throw Error('Already in your pantry.')
      next[id] = (next[id] || 0) + quantity
    }
  }
  const items = Object.entries(next).map(([productId, quantity]) => ({ productId, quantity }))
  if (!validItems(items)) throw Error('Check quantities and available stock.')
  const lines = items.map(({ productId, quantity }) => ({ item: ITEMS_BY_ID[productId], qty: quantity }))
  const bill = computeBill(lines)
  const existing = Object.entries(cart).reduce((sum, [id, qty]) => sum + ITEMS_BY_ID[id].price * qty, 0)
  const change = bill.subtotal - existing
  const over = session.budget !== null && bill.total > session.budget
  const quote = JSON.stringify([operations, next, lines.map(l => l.item.price), bill, session.budget])
  return { next, bill, existing, change, over, quote }
}

export function proposedChanges(result, session) {
  const ops = result.operations.length ? result.operations : result.items.map(item => ({ op: 'add', ...item }))
  return ops.filter(o => o.op === 'remove' || !session.pantryItems.includes(o.replaceWithProductId || o.productId))
}

// Only offer a smaller basket for additions. Never drop a removal or split a swap.
export function budgetOption(cart, ops, session) {
  if (!ops.every(op => op.op === 'add')) return []
  const sorted = [...ops].sort((a, b) => ITEMS_BY_ID[a.productId].price - ITEMS_BY_ID[b.productId].price)
  const option = []
  for (const op of sorted) {
    const single = { ...op, quantity: 1 }
    if (!projectCart(cart, [...option, single], session).over) option.push(single)
  }
  return option
}
