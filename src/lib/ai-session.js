import { ITEMS } from '../data/items.js'

export const sources = ['text', 'voice', 'image']
export const intents = ['search_products', 'find_alternatives', 'answer_question', 'clarify', 'build_cart']

export function exact(obj, fields) {
  return obj && typeof obj === 'object' && !Array.isArray(obj) &&
    Object.keys(obj).length === fields.length && fields.every(key => Object.hasOwn(obj, key))
}

export function plain(value) {
  return typeof value === 'string' && value.trim() && value.length <= 500 && !/[<>\x00-\x1f]/.test(value)
}

export function validItems(items) {
  return Array.isArray(items) && items.length <= ITEMS.length && items.every(item =>
    exact(item, ['productId', 'quantity']) && Number.isSafeInteger(item.quantity) &&
    item.quantity > 0 && ITEMS.some(p => p.id === item.productId && item.quantity <= p.stock)) &&
    new Set(items.map(item => item.productId)).size === items.length
}

function unique(list, max, valid) {
  return Array.isArray(list) && list.length <= max && new Set(list).size === list.length && list.every(valid)
}

const known = id => ITEMS.some(p => p.id === id)

export const detectionStatuses = ['matched', 'unclear', 'no_match']

export function validateDetection(data) {
  if (!exact(data, ['status', 'candidates']) || !detectionStatuses.includes(data.status) ||
      !unique(data.candidates, ITEMS.length, known) ||
      (data.status === 'matched') !== (data.candidates.length > 0)) {
    throw Error('Invalid image detection')
  }
  return data
}

export function validSession(value) {
  return exact(value, ['budget', 'peopleCount', 'dietaryPrefs', 'pantryItems', 'history']) &&
    (value.budget === null || (Number.isSafeInteger(value.budget) && value.budget > 0 && value.budget <= 10000000)) &&
    Number.isInteger(value.peopleCount) && value.peopleCount >= 1 && value.peopleCount <= 50 &&
    unique(value.dietaryPrefs, 8, pref => plain(pref) && pref.length <= 40) &&
    unique(value.pantryItems, ITEMS.length, known) &&
    Array.isArray(value.history) && value.history.length <= 3 && value.history.every(turn =>
      exact(turn, ['source', 'intent', 'productIds']) && sources.includes(turn.source) &&
      intents.includes(turn.intent) && unique(turn.productIds, ITEMS.length, known))
}

export function validContext(context) {
  const fields = ['session', 'cart', 'cartRevision']
  if (context?.pendingProposal !== undefined) {
    fields.push('pendingProposal')
    if (!validOperations(context.pendingProposal)) return false
  }
  return exact(context, fields) && validSession(context.session) &&
    validItems(context.cart) && Number.isSafeInteger(context.cartRevision) && context.cartRevision >= 0
}

export function validOperations(operations) {
  if (!Array.isArray(operations) || operations.length > ITEMS.length) return false
  const seen = new Set()
  return operations.every(entry => {
    const keys = ['op', 'productId', 'quantity']
    const ids = [entry?.productId]
    if (entry?.op === 'replace') {
      keys.push('replaceWithProductId')
      ids.push(entry.replaceWithProductId)
    }
    return exact(entry, keys) && ['add', 'remove', 'replace'].includes(entry.op) &&
      Number.isSafeInteger(entry.quantity) && entry.quantity > 0 &&
      ids.every(id => {
        if (seen.has(id) || !ITEMS.some(p => p.id === id && entry.quantity <= p.stock)) return false
        seen.add(id)
        return true
      })
  })
}

export function validateSuggestion(data) {
  if (!exact(data, ['intent', 'message', 'items', 'operations', 'clarification']) ||
      !intents.includes(data.intent) || !plain(data.message) ||
      !(data.clarification === null || plain(data.clarification)) ||
      !validItems(data.items) || !validOperations(data.operations) ||
      (data.operations.length && (data.items.length || data.intent !== 'build_cart' || data.clarification))) {
    throw new Error('Invalid suggestion')
  }
  return data
}

// Capture identity and revision before awaiting a Worker response. No cart writes.
export function prepareTurn(store, source, preferences = {}, pending) {
  const { sessionContext, cartRevision, cart } = store.getState()
  const session = structuredClone({ ...sessionContext, ...preferences })
  const context = {
    session, cartRevision,
    cart: Object.entries(cart).map(([productId, quantity]) => ({ productId, quantity })),
    pendingProposal: pending?.revision === cartRevision ? structuredClone(pending.operations) : [],
  }
  if (!sources.includes(source) || !Object.keys(preferences).every(key =>
    ['budget', 'peopleCount', 'dietaryPrefs', 'pantryItems'].includes(key)) || !validContext(context)) {
    throw new Error('Invalid context')
  }
  return {
    context: structuredClone(context),
    accept(result, target) {
      const current = store.getState()
      if (current.sessionContext !== sessionContext || current.cartRevision !== cartRevision) return false
      if (source === 'image') {
        const { candidates } = validateDetection(result)
        const turn = { source, intent: candidates.length ? 'answer_question' : 'clarify', productIds: [...candidates] }
        store.setState({ sessionContext: { ...session, history: [...session.history.slice(-2), turn] } })
        return true
      }
      const { intent, items, operations } = validateSuggestion(result)
      if (operations.some(o => o.op !== 'add' && !(cart[o.productId] >= o.quantity))) {
        throw Error('Requested removal exceeds the quantity in your cart.')
      }
      if (operations.length && target === 'proposal') {
        throw Error('This reply edits your cart. Please request a revised suggestion instead.')
      }
      if (target !== 'cart' && operations.some(op => op.op !== 'add' &&
        context.pendingProposal.some(change => change.productId === op.productId))) {
        throw Error('Remove from the proposed basket or your actual cart? Please specify which.')
      }
      const turn = { source, intent, productIds: [...items, ...operations].map(item => item.productId) }
      store.setState({ sessionContext: { ...session, history: [...session.history.slice(-2), turn] } })
      return true
    },
  }
}
