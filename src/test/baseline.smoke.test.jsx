import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import App from '../App'
import { DELIVERY_FEE, ITEMS, ITEMS_BY_ID, computeBill, formatINR } from '../data/items'
import { useQuickAiStore } from '../store/useQuickAiStore'

describe('baseline catalog and integer paise billing math', () => {
  it('preserves unique catalog product IDs and numeric stock counts', () => {
    const ids = ITEMS.map((item) => item.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ITEMS_BY_ID.milk.stock).toBeGreaterThan(0)
    expect(ITEMS_BY_ID.bread.stock).toBeGreaterThan(0)
    expect(ITEMS_BY_ID.eggs.stock).toBeGreaterThan(0)
    expect(ITEMS_BY_ID.lipbalm.stock).toBe(0)
    expect(ITEMS_BY_ID.batteries.stock).toBe(0)
  })

  it('computes empty, below-threshold, and free-delivery bills in integer paise', () => {
    const empty = computeBill([])
    expect(empty.subtotal).toBe(0)
    expect(empty.delivery).toBe(0)
    expect(empty.total).toBe(0)

    const below = computeBill([{ item: ITEMS_BY_ID.milk, qty: 1 }])
    expect(below.subtotal).toBe(ITEMS_BY_ID.milk.price)
    expect(Number.isInteger(below.subtotal)).toBe(true)
    expect(below.delivery).toBe(DELIVERY_FEE)
    expect(below.eligible).toBe(false)
    expect(below.total).toBe(ITEMS_BY_ID.milk.price + DELIVERY_FEE)

    const above = computeBill([{ item: ITEMS_BY_ID.coffee, qty: 2 }])
    expect(above.eligible).toBe(true)
    expect(above.delivery).toBe(0)
    expect(above.savings).toBe(0)
    expect(above.total).toBe(above.subtotal)
  })

  it('formats integer paise as INR display values', () => {
    expect(formatINR(19900)).toBe('₹199')
    expect(formatINR(125000)).toBe('₹1,250')
    expect(formatINR(3450)).toBe('₹34.50')
  })
})

describe('baseline app render smoke test', () => {
  beforeEach(async () => {
    await useQuickAiStore.getState().resetDemoData()
  })

  it('renders onboarding and enters home as guest', async () => {
    render(<App />)

    expect(screen.getByText('Everyday essentials. Effortlessly.')).toBeVisible()
    const guestBtn = await screen.findByRole('button', { name: /browse as guest/i }, { timeout: 4000 })
    expect(guestBtn).toBeInTheDocument()

    fireEvent.click(guestBtn)

    expect(screen.getByRole('navigation', { name: /main navigation/i })).toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: /search products/i })).toBeInTheDocument()
  })
})
