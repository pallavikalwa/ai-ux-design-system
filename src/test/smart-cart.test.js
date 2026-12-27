import { expect, it } from 'vitest'
import { budgetOption, projectCart, proposedChanges, reviewCart } from '../lib/smart-cart'
import { validateSuggestion } from '../lib/ai-session'
import { useQuickAiStore as store } from '../store/useQuickAiStore'

const add = { op: 'add', productId: 'milk', quantity: 1 }
const replace = { op: 'replace', productId: 'bread', replaceWithProductId: 'milk', quantity: 1 }
const result = { intent: 'build_cart', items: [], operations: [replace], message: 'Swap', clarification: null }
const session = { budget: 5800, pantryItems: [] }

it.each([
  [add, add], [replace, add], [{ ...add, extra: true }], [{ ...add, quantity: -1 }],
  [{ ...replace, replaceWithProductId: 'unknown' }], [{ ...add, op: 'checkout' }],
  [{ ...add, quantity: 1.2 }], [{ ...replace, replaceWithProductId: 'bread' }],
])('rejects malformed or ambiguous changes %#', (...args) => {
  expect(() => validateSuggestion({ ...result, operations: args })).toThrow()
})

it('projects replacements, removal, fees, stock and pantry without mutating the cart', () => {
  const cart = { bread: 1 }
  expect(validateSuggestion(result)).toEqual(result)
  expect(projectCart(cart, [replace], session)).toMatchObject({
    next: { milk: 1 }, bill: { subtotal: 3400, delivery: 2500, total: 5900 }, over: true,
  })
  expect(projectCart({ milk: 1 }, [{ ...add, op: 'remove' }], session).bill.total).toBe(0)
  expect(() => projectCart({}, [replace], session)).toThrow()
  expect(() => projectCart({ milk: 18 }, [add], session)).toThrow()
  expect(proposedChanges(result, { pantryItems: ['milk'] })).toEqual([])
  expect(budgetOption({}, [add, { ...add, productId: 'bread' }], { ...session, budget: 6000 })).toEqual([add])
  expect(cart).toEqual({ bread: 1 })
})

it('rejects missing confirmation, changed quotes and duplicate submissions', () => {
  const state = store.getState()
  const { quote } = projectCart(state.cart, [add], state.sessionContext)
  const review = { revision: state.cartRevision, operations: [add], session: state.sessionContext, quote }
  expect(state.confirmProposal(review)).toBe(false)
  expect(state.confirmProposal({ ...review, confirmed: true, quote: 'stale' })).toBe(false)
  expect(store.getState().cart).toEqual({})
  expect(state.confirmProposal({ ...review, confirmed: true })).toBe(true)
  expect(state.confirmProposal({ ...review, confirmed: true })).toBe(false)
  expect(store.getState().cart).toEqual({ milk: 1 })
})

it('keeps integer paise across mixed changes and skips without authorizing an empty edit', () => {
  expect(projectCart({ bread: 1 }, [replace], session)).toMatchObject({ existing: 4500, change: -1100 })
  expect(projectCart({ milk: 1 }, [{ ...add, op: 'remove' }], session)).toMatchObject({ existing: 3400, change: -3400 })
  expect(reviewCart({ gummies: 1 }, [], session)).toMatchObject({
    existing: 24900, change: 0, bill: { delivery: 0, total: 24900 }, over: true,
  })
  expect(() => projectCart({ gummies: 1 }, [], session)).toThrow()
  for (const budget of [5899, 5900, 5901]) {
    expect(projectCart({}, [add], { ...session, budget }).over).toBe(budget < 5900)
  }
})
