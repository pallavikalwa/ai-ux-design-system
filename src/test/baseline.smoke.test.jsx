import { describe, expect, it } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import App from '../App'
import { ITEMS, ITEMS_BY_ID, computeBill, formatINR } from '../data/items'

describe('baseline catalog and billing math', () => {
  it('preserves unique catalog product IDs including core grocery items', () => {
    const ids = ITEMS.map((item) => item.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ITEMS_BY_ID.milk).toBeDefined()
    expect(ITEMS_BY_ID.bread).toBeDefined()
    expect(ITEMS_BY_ID.eggs).toBeDefined()
  })

  it('computes empty, below-threshold, and free-delivery bills consistently', () => {
    const empty = computeBill([])
    expect(empty.subtotal).toBe(0)
    expect(empty.delivery).toBe(0)
    expect(empty.total).toBe(0)

    const below = computeBill([{ item: ITEMS_BY_ID.milk, qty: 1 }])
    expect(below.subtotal).toBe(ITEMS_BY_ID.milk.price)
    expect(below.delivery).toBe(25)
    expect(below.eligible).toBe(false)
    expect(below.total).toBe(ITEMS_BY_ID.milk.price + 25)

    const above = computeBill([{ item: ITEMS_BY_ID.coffee, qty: 2 }])
    expect(above.eligible).toBe(true)
    expect(above.delivery).toBe(0)
    expect(above.total).toBe(above.subtotal - above.savings)
  })

  it('formats INR amounts with rupee symbol', () => {
    expect(formatINR(199)).toBe('₹199')
    expect(formatINR(1250)).toBe('₹1,250')
  })
})

describe('baseline app render smoke test', () => {
  it('renders onboarding and enters home as guest', () => {
    render(<App />)

    const guestBtn = screen.getByRole('button', { name: /browse as guest/i })
    expect(guestBtn).toBeInTheDocument()

    fireEvent.click(guestBtn)

    expect(screen.getByRole('navigation', { name: /main navigation/i })).toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: /search products/i })).toBeInTheDocument()
  })
})
