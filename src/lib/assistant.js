import { ITEMS, findAlternatives } from '../data/items'
import { plain, validateSuggestion } from './ai-session'

export const breakfast = 'Plan breakfast for two under ₹300 with milk and bread'
export const refine = 'Skip what I already have and keep the budget'

function demo(text, session) {
  if (session.dietaryPrefs.length) return {
    intent: 'clarify', message: 'Check product labels.', items: [], operations: [],
    clarification: 'Offline Demo cannot verify dietary preferences. Check labels and shop manually.',
  }
  const matches = ITEMS.filter(p => text.toLowerCase().replaceAll(' ', '').includes(p.id))
  const missing = matches.find(p => !p.stock)
  if (missing) return {
    intent: 'find_alternatives', message: missing.name + ' is unavailable. Another option in this aisle:',
    items: findAlternatives(missing.id, 1).map(p => ({ productId: p.id, quantity: 1 })),
    operations: [], clarification: null,
  }
  const ids = /breakfast/i.test(text) ? ['milk', 'bread']
    : /paneer/i.test(text) ? ['paneer', 'tomatoes', 'onions', 'rice']
    : /skip|keep the budget/i.test(text) ? session.history.findLast(t => t.intent === 'build_cart')?.productIds || []
    : matches.map(p => p.id)
  const items = ids.filter(id => !session.pantryItems.includes(id) && ITEMS.some(p => p.id === id && p.stock))
    .map(productId => ({ productId, quantity: 1 }))
  return {
    intent: items.length ? 'build_cart' : 'clarify',
    message: items.length ? 'Local catalogue suggestion' : 'No available match',
    items, operations: [], clarification: items.length ? null : 'Try breakfast, paneer or a product name.',
  }
}

const failures = {
  400: 'Check the input or try a clearer photo.',
  413: 'Input too large. Try a smaller image or start a new conversation.',
  429: 'Quota reached. Wait or choose Offline Demo.',
  502: 'Could not validate the response.',
  503: 'AI is disabled. Choose Offline Demo to shop locally.',
  504: 'Request timed out.',
}

export async function ask({ mode, source, text, context, image, signal }) {
  if (!plain(text)) throw Error('Use 1–500 characters without angle brackets or line breaks.')
  if (mode === 'offline') return validateSuggestion(demo(text, context.session))
  if (!navigator.onLine) throw Error('You’re offline. Reconnect or choose Offline Demo.')
  const metadata = new TextEncoder().encode(JSON.stringify({ mode, source, text, context }))
  if (metadata.length > 4096) throw Error(failures[413])
  const headers = image ? {
    'Content-Type': image.type, 'X-AI-Input': btoa(String.fromCharCode(...metadata)),
  } : { 'Content-Type': 'application/json' }
  const response = await fetch('/api/ai', {
    method: 'POST', headers, body: image || metadata, signal, redirect: 'error', credentials: 'omit',
  }).catch(() => { throw Error('Connection failed. Check your network or choose Offline Demo.') })
  if (!response.ok) throw Error(failures[response.status] || 'AI is unavailable. Try Offline Demo.')
  try {
    return validateSuggestion(await response.json())
  } catch {
    throw Error('Invalid response. Nothing changed.')
  }
}
