import { ITEMS } from './items'

// UI range slider stays in whole rupees for ergonomics; comparisons convert to integer paise.
export const BUDGET_MIN = 20
export const BUDGET_MAX = 1000
export const BUDGET_MIN_RUPEES = BUDGET_MIN
export const BUDGET_MAX_RUPEES = BUDGET_MAX

export const SORT_OPTIONS = [
  { id: 'popular', label: 'Popularity', short: 'Popularity' },
  { id: 'price-asc', label: 'Price: Low to High', short: 'Price ↑' },
  { id: 'price-desc', label: 'Price: High to Low', short: 'Price ↓' },
  { id: 'rating', label: 'Rating', short: 'Rating' },
]

export const DISCOUNT_OPTIONS = [
  { id: 10, label: '10%+ off' },
  { id: 20, label: '20%+ off' },
  { id: 30, label: '30%+ off' },
]

export const SIZE_BUCKETS = [
  { id: 'small', label: 'Up to 100 g/ml' },
  { id: 'medium', label: 'Over 100 to 500 g/ml' },
  { id: 'large', label: 'Above 500 g/ml' },
  { id: 'pack', label: 'Pack / Device' },
]

export const BRANDS = [...new Set(ITEMS.map((item) => item.brand))].sort((a, b) => a.localeCompare(b))

export const DEFAULT_FILTERS = {
  sort: 'popular',
  inStock: false,
  offers: false,
  under100: false,
  veg: false,
  brands: [],
  minPrice: BUDGET_MIN_RUPEES,
  maxPrice: BUDGET_MAX_RUPEES,
  sizes: [],
  discounts: [],
}

export function discountPercent(item) {
  if (!item.mrp || item.mrp <= item.price) return 0
  return Math.round(((item.mrp - item.price) / item.mrp) * 100)
}

export function sizeBucket(item) {
  const match = /^([\d.]+)\s*(kg|g|l|ml)\b/i.exec(item.unit)
  if (!match) return 'pack'
  const value = parseFloat(match[1])
  const type = match[2].toLowerCase()
  const grams = type === 'kg' || type === 'l' ? value * 1000 : value
  if (grams <= 100) return 'small'
  if (grams <= 500) return 'medium'
  return 'large'
}

export function countActiveFilters(f) {
  let n = 0
  if (f.inStock) n += 1
  if (f.offers) n += 1
  if (f.under100) n += 1
  if (f.veg) n += 1
  n += f.brands.length
  if (f.minPrice !== BUDGET_MIN_RUPEES || f.maxPrice !== BUDGET_MAX_RUPEES) n += 1
  n += f.sizes.length
  n += f.discounts.length
  return n
}

export function applyFilters(items, f) {
  const minPaise = f.minPrice * 100
  const maxPaise = f.maxPrice * 100
  const maxDiscount = f.discounts.length ? Math.min(...f.discounts) : 0
  let list = items.filter((item) => {
    if (f.inStock && !(item.stock > 0)) return false
    if (f.offers && discountPercent(item) < 10) return false
    if (f.under100 && item.price >= 10000) return false
    if (f.veg && !item.veg) return false
    if (f.brands.length && !f.brands.includes(item.brand)) return false
    if (item.price < minPaise || item.price > maxPaise) return false
    if (f.sizes.length && !f.sizes.includes(sizeBucket(item))) return false
    if (maxDiscount && discountPercent(item) < maxDiscount) return false
    return true
  })

  if (f.sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price)
  else if (f.sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price)
  else if (f.sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating)
  else list = [...list].sort((a, b) => (b.popularity || 0) - (a.popularity || 0))

  return list
}
