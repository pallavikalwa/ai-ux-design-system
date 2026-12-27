import { ITEMS, findAlternatives } from '../data/items'
import { groundReplacements } from './catalogue-match'
import { plain, validateDetection, validateSuggestion } from './ai-session'

export const breakfast = 'Plan breakfast for two under ₹300 with milk and bread'
export const refine = 'Skip what I already have and keep the budget'

function demo(text, session) {
  if (session.dietaryPrefs.length) return {
    intent: 'clarify', message: 'Check product labels.', items: [], operations: [],
    clarification: 'Offline Demo cannot verify dietary preferences. Check labels and shop manually.',
  }
  const matches = ITEMS.filter(p => text.toLowerCase().replaceAll(' ', '').includes(p.id))
  const missing = matches.find(p => !p.stock)
  if (missing) {
    const alternatives = findAlternatives(missing.id)
    return {
      intent: 'find_alternatives', message: missing.name + ' is unavailable.',
      items: alternatives.map(p => ({ productId: p.id, quantity: 1 })),
      operations: [], clarification: alternatives.length ? null : missing.name + ' is unavailable. No equivalent in stock.',
    }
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

function failure(message, retryable = false, catalogue = true) {
  return Object.assign(new Error(message), { retryable, catalogue })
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
  if (response.status === 502 || response.status === 504) {
    // Finish reading the Worker diagnostic before the caller aborts in cleanup.
    if (response.headers.get('content-type')?.includes('application/json')) {
      await response.json().catch(() => null)
    }
    if (response.status === 504) throw failure('The AI request timed out. Try again.', true)
    throw failure('The assistant could not respond. Try again shortly.', true)
  }
  if (response.status === 413) throw failure(tooLarge, false, false)
  if ([400, 415].includes(response.status)) throw failure('Check your message or choose a clearer photo.', false, false)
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
  if (metadata.length > 4096) throw failure(tooLarge, false, false)
  const headers = image ? {
    'Content-Type': image.type, 'X-AI-Input': btoa(String.fromCharCode(...metadata)),
  } : { 'Content-Type': 'application/json' }
  const response = await fetch('/api/ai', {
    method: 'POST', headers, body: image || metadata, signal, redirect: 'error', credentials: 'omit',
  }).catch(() => { throw networkFailure() })
  await checkResponse(response)
  try {
    const data = await response.json()
    if (source === 'image') return validateDetection(data)
    return groundReplacements(text, validateSuggestion(data))
  } catch {
    if (source === 'image') throw failure('Invalid photo result. Discard the photo or try a clearer one.', false, false)
    throw failure('Invalid reply. Try rephrasing your request.', false, false)
  }
}
