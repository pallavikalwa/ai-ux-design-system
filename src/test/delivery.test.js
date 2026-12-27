import { expect, it } from 'vitest'
import { dates, deliverySnapshot, standard, hours, available } from '../lib/delivery'
import { useQuickAiStore } from '../store/useQuickAiStore'

const now = new Date(2026, 11, 31, 19, 59)
const today = { type: 'Later today', date: '2026-12-31', start: 20 }

it('records standard without inventing a delivery time', () => {
  expect(deliverySnapshot(standard, now)).toEqual(standard)
})

it('closes later windows at their start and rejects a missing choice', () => {
  expect(deliverySnapshot({ ...today, start: null }, now)).toBeNull()
  expect(deliverySnapshot(today, now)).toEqual({ ...today, end: 22 })
  const cutoff = new Date(2026, 11, 31, 20)
  expect(deliverySnapshot(today, cutoff)).toBeNull()
  expect(hours.some(hour => available(today.date, hour, cutoff))).toBe(false)
  expect(deliverySnapshot(today, new Date(2027, 0, 1, 7))).toBeNull()
})

it('limits future choices to seven local days and copies the window', () => {
  expect(dates(now)[1]).toBe('2027-01-01')
  const choice = { type: 'Scheduled', date: '2027-01-01', start: 8 }
  const saved = deliverySnapshot(choice, now)
  choice.start = 13
  expect(saved).toMatchObject({ start: 8, end: 10 })
  expect(deliverySnapshot(choice, now)).toBeNull()
  expect(deliverySnapshot({ ...choice, start: 10, date: '2027-01-08' }, now)).toBeNull()
})

it('rejects stale windows at submission without losing the cart', async () => {
  const store = useQuickAiStore.getState()
  await store.resetDemoData()
  store.addQuantity('milk', 1)
  expect(await store.finalizeOrder({ ...today, date: '2000-01-01' })).toBeNull()
  expect(useQuickAiStore.getState().cart).toEqual({ milk: 1 })
  expect(useQuickAiStore.getState().orders).toEqual([])
})

it('rejects invalid address writes and blocks checkout for a legacy invalid default', async () => {
  const store = useQuickAiStore.getState()
  const original = store.addresses
  for (const pincode of ['7', '1234567', '12345a', ' 123456', 123456]) {
    expect(store.addAddress({ pincode })).toBeNull()
  }
  expect(useQuickAiStore.getState().addresses).toBe(original)
  useQuickAiStore.setState({ addresses: [{ ...original[0], pincode: '7' }], cart: { milk: 1 } })
  try {
    expect(await store.finalizeOrder()).toBeNull()
    expect(useQuickAiStore.getState().cart).toEqual({ milk: 1 })
  } finally {
    useQuickAiStore.setState({ addresses: original, cart: store.cart })
  }
})
