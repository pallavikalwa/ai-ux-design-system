// Lightweight zero-dependency IndexedDB adapter (v1).
// Stores ONLY durable client state per docs/DATABASE.md.
// `sessionContext` is strictly memory-only and is NEVER created as an object store.

export const DB_NAME = 'quickai-db'
export const DB_VERSION = 1

export const DURABLE_STORES = [
  'cart',
  'wishlist',
  'addresses',
  'preferences',
  'onboarding',
  'orders',
]

function isIndexedDbAvailable() {
  return typeof indexedDB !== 'undefined' && indexedDB !== null
}

let dbPromise = null

export function openQuickAiDb() {
  if (!isIndexedDbAvailable()) return Promise.resolve(null)
  if (dbPromise) return dbPromise

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = (event) => {
      const db = event.target.result
      // v1 schema migration hook
      if (event.oldVersion < 1) {
        DURABLE_STORES.forEach((storeName) => {
          if (!db.objectStoreNames.contains(storeName)) {
            db.createObjectStore(storeName)
          }
        })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => {
      dbPromise = null
      reject(request.error || new Error('Failed to open IndexedDB'))
    }
    request.onblocked = () => {
      dbPromise = null
      reject(new Error('IndexedDB upgrade blocked by another tab'))
    }
  })

  return dbPromise
}

export async function idbGet(storeName, key = 'current') {
  try {
    const db = await openQuickAiDb()
    if (!db) return { ok: false, value: undefined, error: null }
    return await new Promise((resolve) => {
      const tx = db.transaction(storeName, 'readonly')
      const req = tx.objectStore(storeName).get(key)
      req.onsuccess = () => resolve({ ok: true, value: req.result, error: null })
      req.onerror = () => resolve({ ok: false, value: undefined, error: String(req.error?.message || req.error) })
    })
  } catch (err) {
    return { ok: false, value: undefined, error: String(err?.message || err) }
  }
}

export async function idbPut(storeName, value, key = 'current') {
  try {
    const db = await openQuickAiDb()
    if (!db) return { ok: false, error: null }
    return await new Promise((resolve) => {
      const tx = db.transaction(storeName, 'readwrite')
      tx.objectStore(storeName).put(value, key)
      tx.oncomplete = () => resolve({ ok: true, error: null })
      tx.onerror = () => resolve({ ok: false, error: String(tx.error?.message || tx.error) })
      tx.onabort = () => resolve({ ok: false, error: String(tx.error?.message || 'Storage write aborted') })
    })
  } catch (err) {
    return { ok: false, error: String(err?.message || err) }
  }
}

// Atomic transaction: persists immutable order snapshot AND clears cart together.
export async function commitOrderAndClearCart(ordersList) {
  try {
    const db = await openQuickAiDb()
    if (!db) return { ok: true, error: null }
    return await new Promise((resolve) => {
      const tx = db.transaction(['orders', 'cart'], 'readwrite')
      tx.objectStore('orders').put(ordersList, 'current')
      tx.objectStore('cart').put({}, 'current')
      tx.objectStore('cart').delete('delivery')
      tx.oncomplete = () => resolve({ ok: true, error: null })
      tx.onerror = () => resolve({ ok: false, error: String(tx.error?.message || tx.error) })
      tx.onabort = () => resolve({ ok: false, error: String(tx.error?.message || 'Order transaction aborted') })
    })
  } catch (err) {
    return { ok: false, error: String(err?.message || err) }
  }
}

export async function clearAllStores() {
  try {
    const db = await openQuickAiDb()
    if (!db) return { ok: true, error: null }
    return await new Promise((resolve) => {
      const tx = db.transaction(DURABLE_STORES, 'readwrite')
      DURABLE_STORES.forEach((storeName) => tx.objectStore(storeName).clear())
      tx.oncomplete = () => resolve({ ok: true, error: null })
      tx.onerror = () => resolve({ ok: false, error: String(tx.error?.message || tx.error) })
      tx.onabort = () => resolve({ ok: false, error: String(tx.error?.message || 'Clear aborted') })
    })
  } catch (err) {
    return { ok: false, error: String(err?.message || err) }
  }
}
