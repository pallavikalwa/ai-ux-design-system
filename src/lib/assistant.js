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

function failure(message, retryable = false) {
  return Object.assign(new Error(message), { retryable })
}

const networkFailure = () => failure('Connection lost. Check your network and try again.', true)
const tooLarge = 'Use a smaller photo or shorten your message.'

async function checkResponse(response) {
  if (response.status === 503) {
    const problem = await response.json().catch(() => null)
    if (problem?.code === 'AI_DISABLED') throw failure('The shopping assistant is unavailable right now.')
    throw failure('The shopping assistant is temporarily unavailable. Try again shortly.', true)
  }
  if (response.status === 429) throw failure('Request limit reached. Please come back later.')
  if (response.status === 502) {
    // Finish reading the Worker diagnostic before the caller aborts in cleanup.
    if (response.headers.get('content-type')?.includes('application/json')) {
      await response.json().catch(() => null)
    }
    throw failure('The assistant could not respond. Try again shortly.', true)
  }
  if (response.status === 504) throw failure('The AI request timed out. Try again.', true)
  if (response.status === 413) throw failure(tooLarge)
  if ([400, 415].includes(response.status)) throw failure('Check your message or choose a clearer photo.')
  if ([401, 403].includes(response.status)) throw failure('The assistant is unavailable here.')
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
    throw failure('The assistant could not be reached.', response.status === 500)
  }
}

export async function ask({ mode, source, text, context, image, signal }) {
  if (!plain(text)) throw Error('Use 1–500 characters without angle brackets or line breaks.')
  if (mode === 'offline') return validateSuggestion(demo(text, context.session))
  if (!navigator.onLine) throw networkFailure()
  const metadata = new TextEncoder().encode(JSON.stringify({ mode, source, text, context }))
  if (metadata.length > 4096) throw failure(tooLarge)
  const headers = image ? {
    'Content-Type': image.type, 'X-AI-Input': btoa(String.fromCharCode(...metadata)),
  } : { 'Content-Type': 'application/json' }
  const response = await fetch('/api/ai', {
    method: 'POST', headers, body: image || metadata, signal, redirect: 'error', credentials: 'omit',
  }).catch(() => { throw networkFailure() })
  await checkResponse(response)
  try {
    return validateSuggestion(await response.json())
  } catch {
    throw failure('Invalid reply. Try rephrasing your request.')
  }
}
