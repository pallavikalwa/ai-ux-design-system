import { expect, it } from 'vitest'
import { ITEMS, ITEMS_BY_ID, complements, findAlternatives, unitPrice } from '../data/items'
import { catalogueMatch, groundReplacements, pantryRemoval, readBudget } from '../lib/catalogue-match'
import { breakfast } from '../lib/assistant'
import { projectCart, proposedChanges } from '../lib/smart-cart'

it.each(['₹300', 'under ₹300.', 'under 300', 'Rs. 300.', '₹300!', '₹300?'])('reads %s as 300 rupees', text => {
  expect(readBudget(text)).toBe(30000)
})

it('only records explicitly owned products, never a bare removal or an ambiguous statement', () => {
  expect(pantryRemoval('Remove bread, I already have it.')).toBe('bread')
  expect(pantryRemoval('Skip Brown Eggs. We already have them')).toBe('eggs')
  for (const text of ['Remove bread', 'Remove milk and bread, I already have it.', 'Do not remove bread, I already have it.']) {
    expect(pantryRemoval(text)).toBeFalsy()
  }
})

it('keeps paise and rejects partial decimal matches', () => {
  expect(readBudget('under ₹0.29')).toBe(29)
  expect(readBudget('under ₹1000000000000000000')).toBeNull()
  expect(readBudget('under ₹300.25.')).toBe(30025)
  expect(readBudget('under ₹300.256')).toBeUndefined()
})

const session = { dietaryPrefs: [], history: [], pantryItems: [], budget: null }
const match = (text, preferences = {}, cart = []) =>
  catalogueMatch(text, { session: { ...session, ...preferences }, cart }).suggestion

it('links only unique stocked catalogue IDs and keeps complements separate from swaps', () => {
  for (const id of [...ITEMS.map(i => i.id), 'missing', '__proto__']) {
    const pairs = complements(id)
    expect(new Set(pairs).size).toBe(pairs.length)
    expect(pairs.every(p => p.id !== id && p.stock > 0 && ITEMS_BY_ID[p.id] === p)).toBe(true)
    expect(findAlternatives(id)).toEqual([])
  }
  expect(complements('milk').map(i => i.id)).toEqual(['bread', 'coffee', 'almonds'])
  expect(complements('batteries')).toEqual([])
  expect(complements('charger')).toEqual([])
})

it('normalizes paise for quantities and excludes incompatible specifications', () => {
  expect(unitPrice(ITEMS_BY_ID.milk)).toEqual({ amount: 680, unit: '100 ml' })
  expect(unitPrice(ITEMS_BY_ID.rice)).toEqual({ amount: 1400, unit: '100 g' })
  expect(unitPrice(ITEMS_BY_ID.eggs)).toEqual({ amount: 1083, unit: 'piece' })
  expect(unitPrice(ITEMS_BY_ID.charger)).toBeNull()
  expect(unitPrice(ITEMS_BY_ID.cable)).toBeNull()
})

it('recognizes every catalogue name and never invents an unavailable product', () => {
  for (const item of ITEMS) {
    const result = match(item.name)
    if (item.stock) expect(result.items).toEqual([{ productId: item.id, quantity: 1 }])
    else expect(result.clarification).toContain('No equivalent')
  }
})

it('uses existing fee thresholds and includes current bag contents in the budget', () => {
  const text = 'two packs of milk, bread x2 under Rs. 180.50'
  const budget = readBudget(text)
  expect(budget).toBe(18050)
  const ops = proposedChanges(match(text), session)
  expect(projectCart({}, ops, { ...session, budget })).toMatchObject({
    next: { milk: 2, bread: 2 }, bill: { total: 18300, delivery: 2500 }, over: true,
  })
  expect(projectCart({ rice: 1 }, ops, { ...session, budget })).toMatchObject({
    bill: { total: 29800, delivery: 0 }, over: true,
  })
  expect(readBudget('budget of ₹1,000')).toBe(100000)
})

it('preserves pantry exclusions and accounts for stock already in the bag', () => {
  expect(match(breakfast, { pantryItems: ['bread'] }).items).toEqual([{ productId: 'milk', quantity: 1 }])
  expect(match('2 milk', {}, [{ productId: 'milk', quantity: 17 }]).clarification).toContain('up to 1')
  expect(match('milk', { dietaryPrefs: ['vegan'] }).items).toEqual([])
})

it.each(['lip balm', 'AA batteries', 'milk or bread', 'eggs and tofu', 'milk milk',
  '0 bread', '1.5 milk', 'remove eggs', '2 milk x3', 'a charger for my laptop', 'no milk', 'chocolate milk'])(
  'asks instead of guessing for %s', text => {
    expect(match(text)).toMatchObject({ intent: 'clarify', items: [], operations: [] })
  },
)


it('blocks unverified provider swaps while preserving named replacements', () => {
  const answer = { ...match('bread'), intent: 'find_alternatives' }
  expect(groundReplacements('another option for milk', answer).items).toEqual([])
  const edit = { ...answer, intent: 'build_cart', items: [], operations: [
    { op: 'replace', productId: 'milk', replaceWithProductId: 'bread', quantity: 1 },
  ] }
  expect(groundReplacements('replace milk with something cheaper', edit).operations).toEqual([])
  expect(groundReplacements('replace milk with bread', edit)).toEqual(edit)
})
