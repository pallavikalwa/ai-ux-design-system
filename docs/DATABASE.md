# QuickAI — Data Models & IndexedDB Schema
Storage Engine: **Zustand + IndexedDB** | Schema Version: `v1` (with migration hook on version bump)

## 1. Core Stores
### Authoritative Bundled Catalog (Not IndexedDB Source of Truth)
- **`products` (bundled JSON catalog):** Preserve existing product IDs (`milk`, `bread`, etc.). Target schema `{ id, name, category, price, unit, stock, imageUrl, tags }`. **Migration deferred to Batch D:** current `src/data/items.js` stores integer rupees and boolean `inStock`; numeric demo `stock` and integer **paise** conversion happen in Batch D.

### Durable IndexedDB Stores (`v1`)
- **`cart`:** `{ productId, quantity }[]` (subtotal & total computed dynamically from `products`)
- **`wishlist`:** `string[]` (`productId` list)
- **`addresses`:** `{ id, label, line1, line2, city, pincode, isDefault }[]`
- **`preferences`:** `{ dietaryPrefs, defaultBudget, peopleCount, reducedMotion, language }`
- **`onboarding`:** `{ completed, completedAt }`
- **`orders`:** `{ id, items: OrderItemSnapshot[], subtotal, deliveryFee, total, createdAt, status, isSimulated: true }`
  - **`OrderItemSnapshot` (Immutable):** `{ productId, nameSnapshot, unitPriceSnapshot, quantity }` — completed orders preserve original prices even if catalog prices change later.

### Memory-Only State (Never Persisted to IndexedDB)
- **`sessionContext`:** `{ budget, peopleCount, dietaryPrefs, pantryItems, history[] }` (in-memory only; cleared on New Conversation)

## Persistence rules
Catalogue is versioned bundled JSON; IndexedDB may cache it but is not authoritative over the shipped version. `sessionContext` is strictly memory-only and must not be created as an IndexedDB object store. Persist cart, wishlist, addresses, preferences, demo orders and onboarding state; handle hydration, migration failure, quota errors and reset. Existing product IDs are preserved; **numeric demo stock and integer paise storage migration are deferred to Batch D** (display INR formatted at UI layer). Order snapshot includes fees, discounts, quantities and total at confirmation. Use atomic writes for order creation and cart clearing; prevent duplicate submission. Do not store real payment credentials or raw media.
