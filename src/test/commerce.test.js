import { beforeEach, describe, expect, it } from 'vitest'
import { ITEMS_BY_ID, findAlternatives } from '../data/items'
import { DEFAULT_FILTERS, applyFilters } from '../data/filters'
import { DURABLE_STORES } from '../store/idbAdapter'
import { createOrderSnapshot, useQuickAiStore } from '../store/useQuickAiStore'

describe('commerce store, stock caps, paise filters, and immutable snapshots', () => {
  beforeEach(async () => {
    await useQuickAiStore.getState().resetDemoData()
  })

  it('never registers sessionContext as a durable IndexedDB store', () => {
    expect(DURABLE_STORES).not.toContain('sessionContext')
    expect(DURABLE_STORES).toEqual(
      expect.arrayContaining(['cart', 'wishlist', 'addresses', 'preferences', 'onboarding', 'orders']),
    )
  })

  it('rejects out-of-stock additions and enforces numeric demo stock caps', () => {
    const store = useQuickAiStore.getState()
    const oosRes = store.addQuantity('lipbalm', 1)
    expect(oosRes.ok).toBe(false)
    expect(oosRes.reason).toBe('out_of_stock')

    const maxStock = ITEMS_BY_ID.earbuds.stock
    const cappedRes = store.addQuantity('earbuds', maxStock + 5)
    expect(cappedRes.ok).toBe(true)
    expect(cappedRes.capped).toBe(true)
    expect(useQuickAiStore.getState().cart.earbuds).toBe(maxStock)

    const overRes = useQuickAiStore.getState().incItem('earbuds')
    expect(overRes.ok).toBe(false)
    expect(overRes.reason).toBe('stock_limit')
  })

  it('creates immutable order snapshots independent of future catalog price changes', async () => {
    useQuickAiStore.getState().addQuantity('milk', 2)
    const mutableCatalog = {
      milk: { ...ITEMS_BY_ID.milk },
    }
    const snapshot = createOrderSnapshot(useQuickAiStore.getState().cart, mutableCatalog)
    expect(snapshot).not.toBeNull()
    expect(snapshot.isSimulated).toBe(true)
    expect(snapshot.items[0].unitPriceSnapshot).toBe(3400)

    // Mutate catalog copy after snapshot creation
    mutableCatalog.milk.price = 99900
    expect(snapshot.items[0].unitPriceSnapshot).toBe(3400)

    const placed = await useQuickAiStore.getState().finalizeOrder()
    expect(placed).not.toBeNull()
    expect(useQuickAiStore.getState().orders).toHaveLength(1)
    expect(useQuickAiStore.getState().cart).toEqual({})
  })

  it('prevents duplicate order submission when cart is cleared', async () => {
    useQuickAiStore.getState().addQuantity('bread', 1)
    const [first, second] = await Promise.all([
      useQuickAiStore.getState().finalizeOrder(),
      useQuickAiStore.getState().finalizeOrder(),
    ])
    const placed = [first, second].filter(Boolean)
    expect(placed).toHaveLength(1)
    expect(useQuickAiStore.getState().orders).toHaveLength(1)
  })

  it('filters rupee slider bounds accurately against integer paise prices', () => {
    const under100 = applyFilters(Object.values(ITEMS_BY_ID), { ...DEFAULT_FILTERS, under100: true })
    expect(under100.every((item) => item.price < 10000)).toBe(true)

    const bounded = applyFilters(Object.values(ITEMS_BY_ID), {
      ...DEFAULT_FILTERS,
      minPrice: 100,
      maxPrice: 200,
    })
    expect(bounded.every((item) => item.price >= 10000 && item.price <= 20000)).toBe(true)
  })

  it('does not substitute unrelated products for unavailable lines', () => {
    expect(findAlternatives('lipbalm')).toEqual([])
    expect(findAlternatives('batteries')).toEqual([])
  })

  it('edits an address by ID without changing the default flag or historical snapshots', async () => {
    const store = useQuickAiStore.getState()
    const home = store.addresses.find(a => a.isDefault)
    store.addQuantity('milk', 1)
    const order = await store.finalizeOrder()
    expect(order.addressSnapshot).toEqual(home)
    expect(order.addressSnapshot).not.toBe(home)
    expect(store.updateAddress(home.id, { ...home, pincode: '12' })).toBe(false)
    expect(store.updateAddress(home.id, { ...home, city: '   ' })).toBe(false)
    expect(store.updateAddress('unknown', home)).toBe(false)
    expect(store.updateAddress(home.id, { ...home, id: 'changed', isDefault: false, line1: 'New street' })).toBe(true)
    expect(useQuickAiStore.getState().addresses.find(a => a.isDefault)).toEqual({ ...home, line1: 'New street' })
    expect(useQuickAiStore.getState().orders[0].addressSnapshot).toEqual(home)
  })

  it('persists address book CRUD and default reassignment in store state', () => {
    const added = useQuickAiStore.getState().addAddress({
      label: 'STUDIO',
      line1: 'Demo Lane 4',
      city: 'Hyderabad',
      pincode: '500001',
    })
    useQuickAiStore.getState().setDefaultAddress(added.id)
    expect(useQuickAiStore.getState().addresses.find((a) => a.id === added.id)?.isDefault).toBe(true)

    useQuickAiStore.getState().deleteAddress(added.id)
    expect(useQuickAiStore.getState().addresses.some((a) => a.isDefault)).toBe(true)
  })

  it('clears memory-only sessionContext cleanly without affecting durable orders', async () => {
    useQuickAiStore.getState().addQuantity('milk', 1)
    await useQuickAiStore.getState().finalizeOrder()
    useQuickAiStore.setState({
      sessionContext: { budget: 30000, peopleCount: 2, dietaryPrefs: ['veg'], pantryItems: ['rice'], history: ['test'] },
    })
    useQuickAiStore.getState().clearSessionContext()
    expect(useQuickAiStore.getState().sessionContext.budget).toBeNull()
    expect(useQuickAiStore.getState().orders).toHaveLength(1)
  })
})
