import { computeBill, ITEMS_BY_ID } from '../src/data/items.js'
import { prepareTurn, validateDetection, validateSuggestion } from '../src/lib/ai-session.js'

// No default transport. Supply an isolated, empty session and the bundled bread PNG.
// The caller owns authorization and routing. Never return prompt, photo or response data.
export async function rehearseBreakfast(store, png, send) {
  const original = store.getState()
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength)
  if (original.sessionContext.history.length || Object.keys(original.cart).length ||
      png.length > 1048576 || view.getUint32(0) !== 0x89504e47 ||
      view.getUint32(16) > 1024 || view.getUint32(20) > 1024) {
    throw new Error('Invalid rehearsal setup')
  }

  const turns = [
    ['voice', 'Plan breakfast for two under ₹300 including fees with milk and bread.',
      { budget: 30000, peopleCount: 2 }, ['milk', 'bread']],
    ['image', 'Which ingredient do I already have?', {}, ['bread']],
    ['text', 'Skip what I already have and keep the original budget.', { pantryItems: ['bread'] }, ['milk']],
  ]
  const metrics = []
  try {
    for (const [source, text, preferences, expected] of turns) {
      const turn = prepareTurn(store, source, preferences)
      const metadata = new TextEncoder().encode(JSON.stringify({ mode: 'sample', source, text, context: turn.context }))
      if (metadata.length > 4096) throw new Error('Oversized metadata')
      const image = source === 'image'
      const headers = image ? {
        'Content-Type': 'image/png', 'X-AI-Input': btoa(String.fromCharCode(...metadata)),
      } : { 'Content-Type': 'application/json' }
      const start = performance.now()
      const response = await send({ method: 'POST', headers, body: image ? png : metadata })
      if (!response.ok) throw new Error('Worker unavailable')
      const result = image ? validateDetection(await response.json()) : validateSuggestion(await response.json())
      const elapsedMs = Math.round(performance.now() - start)
      const ids = image ? result.candidates : result.items.map(i => i.productId)
      if ((!image && result.intent !== 'build_cart') || ids.length !== expected.length ||
          !expected.every(id => ids.includes(id))) throw new Error('Unexpected suggestion')
      const lines = image ? [] : result.items.map(i => ({ item: ITEMS_BY_ID[i.productId], qty: i.quantity }))
      if (!image && computeBill(lines).total > turn.context.session.budget) throw new Error('Budget exceeded')
      if (!turn.accept(result) || store.getState().cart !== original.cart) throw new Error('Stale turn')
      metrics.push({ source, elapsedMs, withinTarget: elapsedMs < (image ? 10000 : 5000) })
    }
    return metrics
  } finally {
    store.getState().clearSessionContext()
  }
}
