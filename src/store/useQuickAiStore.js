import { deliverySnapshot, standard, validPin } from '../lib/delivery'
import { create } from 'zustand'
import { projectCart } from '../lib/smart-cart'
import { ITEMS_BY_ID, computeBill, makeOrderId } from '../data/items'
import { clearAllStores, commitOrderAndClearCart, idbGet, idbPut } from './idbAdapter'

export const DEFAULT_ADDRESSES = [
  {
    id: 'addr_home',
    label: 'HOME',
    line1: 'Demo Residence, Block A',
    line2: '',
    city: 'Hyderabad',
    pincode: '500081',
    isDefault: true,
  },
  {
    id: 'addr_work',
    label: 'WORK',
    line1: 'Demo Workspace Park',
    line2: '',
    city: 'Hyderabad',
    pincode: '500032',
    isDefault: false,
  },
]

export const DEFAULT_PREFERENCES = {
  whatsapp: false,
  push: true,
  savings: false,
  hideSensitive: false,
  dietaryPrefs: [],
  defaultBudget: 30000, // integer paise (₹300)
  peopleCount: 1,
}

export const EMPTY_SESSION_CONTEXT = {
  budget: null,
  peopleCount: 1,
  dietaryPrefs: [],
  pantryItems: [],
  history: [],
}

export function createOrderSnapshot(cart, catalogById = ITEMS_BY_ID, preference = standard) {
  const createdAt = Date.now()
  const delivery = deliverySnapshot(preference, new Date(createdAt))
  if (!delivery) return null
  const entries = Object.entries(cart)
    .filter(([id, qty]) => qty > 0 && catalogById[id])
    .map(([id, qty]) => ({ item: catalogById[id], qty }))

  if (entries.length === 0) return null

  const bill = computeBill(entries)
  const items = entries.map(({ item, qty }) => ({
    productId: item.id,
    nameSnapshot: item.name,
    unitSnapshot: item.unit,
    unitPriceSnapshot: item.price, // immutable integer paise snapshot
    quantity: qty,
  }))

  return {
    id: makeOrderId(),
    items,
    subtotal: bill.subtotal,
    deliveryFee: bill.delivery,
    discount: bill.savings,
    total: bill.total,
    createdAt,
    delivery,
    status: 'saved_simulated',
    isSimulated: true,
  }
}

export const useQuickAiStore = create((set, get) => ({
  // Durable state (persisted to IndexedDB)
  deliveryDraft: standard,
  cart: {}, // { [productId]: quantity }
  wishlist: [], // string[] of productIds
  addresses: DEFAULT_ADDRESSES,
  preferences: DEFAULT_PREFERENCES,
  onboardingCompleted: false,
  orders: [], // OrderSnapshot[] (newest first)
  cartRevision: 0,

  // Memory-only AI session context (NEVER persisted to IndexedDB)
  sessionContext: { ...EMPTY_SESSION_CONTEXT },

  // Runtime flags
  hydrated: false,
  isPlacingOrder: false,
  storageError: null,

  hydrate: async () => {
    const [cartRes, wishRes, addrRes, prefRes, onbRes, ordRes, draftRes] = await Promise.all([
      idbGet('cart'),
      idbGet('wishlist'),
      idbGet('addresses'),
      idbGet('preferences'),
      idbGet('onboarding'),
      idbGet('orders'),
      idbGet('cart', 'delivery'),
    ])

    const err =
      cartRes.error || wishRes.error || addrRes.error || prefRes.error || onbRes.error || ordRes.error || draftRes.error

    const draft = draftRes.value
    set({
      deliveryDraft: ['Scheduled', 'Later today'].includes(draft?.type)
        ? { type: draft.type, date: typeof draft.date === 'string' ? draft.date : '', start: Number.isInteger(draft.start) ? draft.start : null }
        : standard,
      cart: cartRes.ok && cartRes.value && typeof cartRes.value === 'object' ? cartRes.value : {},
      wishlist: wishRes.ok && Array.isArray(wishRes.value) ? wishRes.value : [],
      addresses:
        addrRes.ok && Array.isArray(addrRes.value) && addrRes.value.length > 0
          ? addrRes.value
          : DEFAULT_ADDRESSES,
      preferences:
        prefRes.ok && prefRes.value && typeof prefRes.value === 'object'
          ? { ...DEFAULT_PREFERENCES, ...prefRes.value }
          : DEFAULT_PREFERENCES,
      onboardingCompleted: !!(onbRes.ok && onbRes.value?.completed),
      orders: ordRes.ok && Array.isArray(ordRes.value) ? ordRes.value : [],
      hydrated: true,
      storageError: err || null,
    })
  },

  addQuantity: (productId, delta = 1) => {
    const item = ITEMS_BY_ID[productId]
    if (!item || !Number.isInteger(delta) || delta <= 0) {
      return { ok: false, reason: 'invalid_item' }
    }
    if (item.stock <= 0) {
      return { ok: false, reason: 'out_of_stock' }
    }

    const prevCart = get().cart
    const current = prevCart[productId] || 0
    const nextQty = Math.min(item.stock, current + delta)
    if (nextQty === current) {
      return { ok: false, reason: 'stock_limit', maxStock: item.stock }
    }

    const nextCart = { ...prevCart, [productId]: nextQty }
    set((state) => ({ cart: nextCart, cartRevision: state.cartRevision + 1 }))
    idbPut('cart', nextCart).then((res) => {
      if (!res.ok && res.error) set({ storageError: res.error })
    })
    return {
      ok: true,
      added: nextQty - current,
      capped: current + delta > item.stock,
      maxStock: item.stock,
    }
  },

  addItems: (ids) => {
    const rejected = []
    let addedCount = 0
    ids.forEach((id) => {
      const res = get().addQuantity(id, 1)
      if (res.ok) addedCount += res.added
      else rejected.push({ id, reason: res.reason })
    })
    return { addedCount, rejected }
  },

  incItem: (productId) => get().addQuantity(productId, 1),

  decItem: (productId, removeAll = false) => {
    const prevCart = get().cart
    const current = prevCart[productId] || 0
    if (current <= 0) return
    const nextCart = { ...prevCart }
    if (removeAll === true || current - 1 <= 0) delete nextCart[productId]
    else nextCart[productId] = current - 1
    set((state) => ({ cart: nextCart, cartRevision: state.cartRevision + 1 }))
    idbPut('cart', nextCart).then((res) => {
      if (!res.ok && res.error) set({ storageError: res.error })
    })
  },

  toggleWishlist: (productId) => {
    if (!ITEMS_BY_ID[productId]) return false
    const prev = get().wishlist
    const exists = prev.includes(productId)
    const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId]
    set({ wishlist: next })
    idbPut('wishlist', next).then((res) => {
      if (!res.ok && res.error) set({ storageError: res.error })
    })
    return !exists
  },

  moveToBag: (productId) => {
    const res = get().addQuantity(productId, 1)
    if (!res.ok) return res
    const nextWishlist = get().wishlist.filter((id) => id !== productId)
    set({ wishlist: nextWishlist })
    idbPut('wishlist', nextWishlist).then((r) => {
      if (!r.ok && r.error) set({ storageError: r.error })
    })
    return res
  },

  setDeliveryDraft: deliveryDraft => {
    set({ deliveryDraft })
    idbPut('cart', deliveryDraft, 'delivery').then(res => {
      if (!res.ok) set({ storageError: res.error })
    })
  },

  addAddress: (payload) => {
    if (!validPin(payload.pincode)) return null
    const newAddr = {
      id: `addr_${Date.now()}`,
      label: payload.label,
      line1: payload.line1,
      line2: payload.line2 || '',
      city: payload.city,
      pincode: payload.pincode,
      isDefault: get().addresses.length === 0,
    }
    const next = [...get().addresses, newAddr]
    set({ addresses: next })
    idbPut('addresses', next).then((res) => {
      if (!res.ok && res.error) set({ storageError: res.error })
    })
    return newAddr
  },

  updateAddress: (id, { label, line1, line2 = '', city, pincode }) => {
    const addresses = get().addresses
    if (!addresses.some(a => a.id === id) || !validPin(pincode) ||
        ![label, line1, city].every(value => typeof value === 'string' && value.trim())) return false
    const next = addresses.map(a => a.id === id
      ? { ...a, label: label.trim(), line1: line1.trim(), line2: line2.trim(), city: city.trim(), pincode }
      : a)
    set({ addresses: next })
    idbPut('addresses', next).then(res => {
      if (!res.ok && res.error) set({ storageError: res.error })
    })
    return true
  },

  deleteAddress: (addressId) => {
    const prev = get().addresses
    if (prev.length <= 1) return
    let next = prev.filter((a) => a.id !== addressId)
    if (!next.some((a) => a.isDefault) && next.length > 0) {
      const replacement = next.find(a => validPin(a.pincode))
      next = next.map(a => ({ ...a, isDefault: a === replacement }))
    }
    set({ addresses: next })
    idbPut('addresses', next).then((res) => {
      if (!res.ok && res.error) set({ storageError: res.error })
    })
  },

  setDefaultAddress: (addressId) => {
    if (!get().addresses.some(a => a.id === addressId && validPin(a.pincode))) return
    const next = get().addresses.map((a) => ({ ...a, isDefault: a.id === addressId }))
    set({ addresses: next })
    idbPut('addresses', next).then((res) => {
      if (!res.ok && res.error) set({ storageError: res.error })
    })
  },

  togglePreference: (key) => {
    const next = { ...get().preferences, [key]: !get().preferences[key] }
    set({ preferences: next })
    idbPut('preferences', next).then((res) => {
      if (!res.ok && res.error) set({ storageError: res.error })
    })
  },

  completeOnboarding: () => {
    set({ onboardingCompleted: true })
    idbPut('onboarding', { completed: true, completedAt: Date.now() }).then((res) => {
      if (!res.ok && res.error) set({ storageError: res.error })
    })
  },

  finalizeOrder: async (delivery = get().deliveryDraft, payment) => {
    const addresses = get().addresses
    const address = addresses.find(a => a.isDefault) || addresses[0]
    if (get().isPlacingOrder || !validPin(address?.pincode)) return null
    const snapshot = createOrderSnapshot(get().cart, ITEMS_BY_ID, delivery)
    if (!snapshot) return null
    snapshot.paymentMethod = payment === "UPI (prototype)" ? payment : "Cash on delivery"
    snapshot.addressSnapshot = { ...address }

    set({ isPlacingOrder: true })
    const nextOrders = [snapshot, ...get().orders]
    const txRes = await commitOrderAndClearCart(nextOrders)

    set((state) => ({
      orders: nextOrders,
      cart: {},
      deliveryDraft: standard,
      cartRevision: state.cartRevision + 1,
      isPlacingOrder: false,
      storageError: txRes.ok ? null : txRes.error,
    }))
    return snapshot
  },

  confirmProposal: ({ revision, operations, quote, session, confirmed }) => {
    const current = get()
    if (confirmed !== true || current.isPlacingOrder || revision !== current.cartRevision ||
        current.sessionContext !== session) return false
    let review
    try {
      review = projectCart(current.cart, operations, session)
    } catch {
      return false
    }
    if (review.over || review.quote !== quote) return false
    set({ cart: review.next, cartRevision: revision + 1 })
    idbPut('cart', review.next).then(res => {
      if (!res.ok) set({ storageError: res.error })
    })
    return true
  },

  clearSessionContext: () => set({ sessionContext: { ...EMPTY_SESSION_CONTEXT } }),

  resetDemoData: async () => {
    const res = await clearAllStores()
    set({
      cart: {},
      deliveryDraft: standard,
      wishlist: [],
      addresses: DEFAULT_ADDRESSES,
      preferences: DEFAULT_PREFERENCES,
      onboardingCompleted: false,
      orders: [],
      cartRevision: 0,
      sessionContext: { ...EMPTY_SESSION_CONTEXT },
      storageError: res.ok ? null : res.error,
    })
  },
}))
