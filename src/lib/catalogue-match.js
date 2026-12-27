import { ITEMS, ITEMS_BY_ID, findAlternatives } from '../data/items'
import { plain, validateSuggestion } from './ai-session'

const aliases = {
  eggs: ['egg'], tomatoes: ['tomato'], onions: ['onion'], almonds: ['almond'],
  lipbalm: ['lip balm'], facewash: ['face wash'], aloe: ['aloe vera'],
  batteries: ['battery', 'aa batteries'], proteinbar: ['protein bar'],
  cable: ['charging cable'], bandages: ['bandage'], electrolyte: ['electrolyte drink'],
}
const names = ITEMS.flatMap(item =>
  [item.name.toLowerCase(), item.id, ...(aliases[item.id] || [])].map(name => [name, item.id])
).sort(([a], [b]) => b.length - a.length)
const numbers = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const budgetPattern = /(?:\b(?:under|within|up to|below|budget(?: of)?)\s*(?:₹|rs\.?|inr)?|₹|\brs\.?|\binr)\s*(\d+(?:,\d{3})*(?:\.\d{1,2})?)(?!\d|\.\d)/i

export function parsePaise(value) {
  const parts = /^(\d*)(?:\.(\d{0,2}))?$/.exec(value)
  if (!parts || !(parts[1] || parts[2])) return undefined
  const paise = Number(parts[1] + (parts[2] || '').padEnd(2, '0'))
  return Number.isSafeInteger(paise) ? paise : undefined
}

export function readBudget(text) {
  const found = text.match(budgetPattern)
  if (!found) return undefined
  return parsePaise(found[1].replaceAll(',', '')) ?? null
}

export function listWithoutBudget(text) {
  return text.replace(budgetPattern, '').trim()
}

// Only a direct, single-product statement can mark an item as already owned.
export function pantryRemoval(text) {
  const match = text.toLowerCase().trim().match(/^(?:please\s+)?(?:remove|skip|omit|exclude)\s+(.+?)[,.;! ]+(?:i|we) already have (?:it|them)[.!]?$/)
  return match && names.find(([name]) => name === match[1])?.[1]
}

export function removalTarget(text, { pendingProposal, cart }) {
  if (!pendingProposal?.length || !/\b(remove|drop|delete|exclude|skip|omit|take out|replace|swap)\b/i.test(text)) return
  const bag = /\b(bag|cart)\b/i.test(text)
  const proposal = /\b(proposal|suggestions?|suggested|proposed|plan|skip what i already have)\b/i.test(text)
  if (bag && proposal) return 'ambiguous'
  if (bag) return 'cart'
  if (proposal) return 'proposal'
  const words = ' ' + text.toLowerCase().replace(/[^a-z0-9-]+/g, ' ') + ' '
  const named = new Set(names.filter(([name]) => words.includes(' ' + name + ' ')).map(([, id]) => id))
  const pending = pendingProposal.some(op => named.has(op.replaceWithProductId || op.productId))
  const actual = cart.some(item => named.has(item.productId))
  if ((pending && actual) || (!named.size && cart.length)) return 'ambiguous'
  if (pending || !cart.length) return 'proposal'
}

// Only additive, named pack requests. Never infer ingredients, dietary suitability or photo contents.
export function catalogueMatch(text, { session, cart }) {
  const matchedNames = {}
  const result = (message, items = [], aisle) => ({
    aisle, matchedNames,
    suggestion: validateSuggestion({
      intent: items.length ? 'build_cart' : 'clarify', message, items, operations: [],
      clarification: items.length ? null : message,
    }),
  })
  const mission = /\b(breakfast|brunch|lunch|dinner|supper|meals?|recipes?|cook|menu|plan|party|picnic|groceries for|shopping list for|feed|cooking)\b/i.test(text)
  const clarify = () => {
    if (mission) {
      return { ...result('Catalogue Match matches specific product names. Try items like milk, bread, eggs—live AI meal planning is unavailable in this demo.'), unsupportedMission: true }
    }
    return result('List product names and pack counts, for example “2 milk and 1 bread under ₹200”.')
  }
  if (!plain(text)) return clarify()
  if (mission && session.dietaryPrefs.length) return clarify()
  if (session.dietaryPrefs.length) return result('I can’t verify dietary preferences. Please check product labels.')
  const budget = readBudget(text)
  if (budget !== undefined && (!budget || budget > 10000000)) return clarify()
  let request = text.toLowerCase().replace(budgetPattern, ' ').replace(/\s+/g, ' ').trim()
  request = request.replace(/^plan breakfast for two\s+with /, '')
  const items = []
  const seen = new Set()
  let skipped = false
  while (request) {
    if (seen.size && !/^(?:and\b|with\b|[,+&]|\d+\s)/.test(request)) return clarify()
    request = request.replace(/^(?:(?:(?:find|get|add|buy|please|and|with|i need|i want)\b|[,+&])\s*)+/, '')
    const count = request.match(/^(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s*(?:x\s*|packs?\s+(?:of\s+)?|\s+)/)
    if (count) request = request.slice(count[0].length)
    const match = names.find(([name]) => request.startsWith(name) && !/\w/.test(request[name.length] || ''))
    if (!match) return clarify()
    const [name, productId] = match
    matchedNames[productId] = name
    request = request.slice(name.length).trimStart()
    const suffix = request.match(/^x\s*(\d+)\b/)
    if (suffix) request = request.slice(suffix[0].length).trimStart()
    if (seen.has(productId) || (count && suffix)) return clarify()
    seen.add(productId)
    const token = count?.[1] ?? suffix?.[1] ?? '1'
    const quantity = /^\d+$/.test(token) ? Number(token) : numbers.indexOf(token)
    if (!Number.isSafeInteger(quantity) || quantity < 1) return clarify()
    const item = ITEMS_BY_ID[productId]
    if (session.pantryItems.includes(productId)) {
      skipped = true
      continue
    }
    if (!item.stock) {
      const alternatives = findAlternatives(productId).filter(p => !session.pantryItems.includes(p.id))
      return result(item.name + ' is unavailable. ' + (alternatives.length
        ? 'Try ' + alternatives.map(p => p.name).join(' or ') + '.' : 'No equivalent in stock.'), [], item.aisle)
    }
    const left = item.stock - (cart.find(line => line.productId === productId)?.quantity || 0)
    if (quantity > left) return result('You can add up to ' + left + ' more packs of ' + item.name + '. Adjust the quantity.')
    items.push({ productId, quantity })
  }
  if (!items.length) return skipped ? result('These items are already in your pantry.') : clarify()
  return result(skipped ? 'Pantry items excluded. Review the remaining packs.' : 'Review the matched packs before adding them.', items)
}

// Model suggestions cannot establish equivalence. Explicitly named cart edits
// remain separate from recommendations and still require customer confirmation.
export function groundReplacements(text, suggestion) {
  const swaps = suggestion.operations.filter(op => op.op === 'replace')
  if (suggestion.intent !== 'find_alternatives' && !swaps.length) return suggestion
  const words = text.toLowerCase().replace(/[^a-z0-9-]+/g, ' ')
  const named = new Set(names.filter(([name]) => (' ' + words + ' ').includes(' ' + name + ' ')).map(([, id]) => id))
  if (swaps.length && swaps.every(op => named.has(op.replaceWithProductId) ||
    findAlternatives(op.productId).some(item => item.id === op.replaceWithProductId))) return suggestion

  const [id] = named
  const alternatives = named.size === 1 && !swaps.length ? findAlternatives(id) : []
  const message = swaps.length ? 'Please name the replacement product.' :
    named.size !== 1 ? 'Which product would you like to replace?' :
      alternatives.length ? 'Equivalent options from the catalogue.' : 'No equivalent in stock for ' + ITEMS_BY_ID[id].name + '.'
  return validateSuggestion({
    intent: alternatives.length ? 'find_alternatives' : 'clarify', message,
    clarification: alternatives.length ? null : message, operations: [],
    items: alternatives.map(item => ({ productId: item.id, quantity: 1 })),
  })
}
