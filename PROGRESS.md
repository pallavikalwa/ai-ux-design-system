# QuickAI — Progress & Decision Log

Date: 2026-12-26 | Base Commit: `800c8d8` | Current Status: **Accelerated Phase 2 (Batches B, C, D) Complete — Pending Owner Review (Uncommitted)** | **Batch A AI Feasibility Gate: PENDING**

## Decision Log
| Date | Decision | Rationale / Scope |
|---|---|---|
| 2026-12-26 | Hosting: **Cloudflare Workers direct** | `wrangler.jsonc` preserving `worker/index.js` SPA asset routing. `freebuff-site.json` left untouched until deploy migration. |
| 2026-12-26 | Atomic quotas: **Durable Objects** (pending free-tier verification) | Binding omitted until class and free-tier terms are verified. |
| 2026-12-26 | Live AI gating: **Disabled** until billing protection verified | `LIVE_AI_ENABLED=false`. Phase 2 keeps Live AI disabled; AI modals labeled **Offline Demo Mode** fixtures only. |
| 2026-12-26 | Product IDs & data migration | All 23 product IDs preserved (`milk`, `bread`, etc.). Migrated to integer **paise** and numeric demo `stock` in Batch D. |
| 2026-12-26 | Typography | **Manrope + Inter**; `JetBrains Mono` permitted strictly for thermal receipts (`ReceiptStage`). `League Gothic` removed from `index.html` and UI. |
| 2026-12-26 | Session context | Strictly **memory-only** in Zustand store; never created as an IndexedDB object store. |

## Completed — Batch A Setup (Committed at `800c8d8`)
- Baseline verified (`quickai-baseline-v1` at `769bf4b`).
- Specs reconciled (`docs/AI_BEHAVIOR.md`, `ARCHITECTURE.md`, `DATABASE.md`, `DESIGN_SYSTEM.md`, `IMPLEMENTATION_PLAN.md`, `PRD.md`, `SECURITY.md`).
- Dev/test tooling (`vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@playwright/test`, `wrangler`), `wrangler.jsonc`, `.dev.vars.example`, and baseline screenshots verified.

## Completed — Accelerated Phase 2 (Uncommitted, Pending Review)

### Batch B — Design Foundations
- Migrated `index.html` (removed `League Gothic`, updated title) and `src/index.css` to authoritative `docs/DESIGN_SYSTEM.md` tokens (`#087A53`, `#066747`, `#05583D`, `#123D2D`, `#E4F3EB`, `#6350C4`, `#F0EBF9`, `#F2B544`, `#EDE5D6`, `#F8F7F2`, `#18201C`, `#626B65`, `#DDE3DE`, `#2563EB`).
- Enforced global `2px solid #2563EB` (`outline-offset: 2px`) `:focus-visible` ring and global `@media (prefers-reduced-motion: reduce)`.
- Applied subtle warm-oat grain selectively (`.paper-grain`), kept product photos/buttons/inputs texture-free.
- Replaced fixed `375×812` black phone frame with adaptive shell: mobile/tablet bottom nav (`lg:hidden`) + desktop sidebar (`hidden lg:flex`, `w-[236px]`).
- Updated `Sheet.jsx` with focus management + Escape handling; restyled `AiHubStage`, `AssistantModal`, `MicModal`, and `CameraModal` to AI indigo/lavender with explicit Offline Demo notices (no AI logic added).
- **Checkpoint B:** `vite build` passed (`3.62s`), Vitest `4/4` passed (`4.00s`).

### Batch C — Onboarding, Core Shopping, Alternatives & Claims Fixes
- Rewrote `Onboarding.jsx` with responsive Manrope lockup, transparent `BrandedBag` + `AiAvatar` (eliminated clipped `QUICK`/`AI` and broken splash images), honest Demo OTP copy.
- Upgraded `HomeStage`, `CategoryStage`, `ProductDetail`, `WishlistStage`, `BagStage`, `ReceiptStage`, `TrackerStage`, and `ProfileStage` to adaptive grids (`2 / 3 / 4 / 5` columns).
- Added in-stock same-aisle **Alternatives** section in `ProductDetail.jsx` (`findAlternatives()` helper).
- Removed misleading claims (`"10 minutes"`, `"11 minutes"`, `"Live map"`, `"live prices"`, `"98% match"`, unconditional `"₹40 smart savings"`) and hardcoded `"Pallavi"` / phone / UPI strings.
- Kept `JetBrains Mono` strictly on thermal receipt (`ReceiptStage.jsx`).
- **Checkpoint C:** `vite build` passed (`3.19s`; CSS `62.04 kB`, JS `291.31 kB`), Vitest `4/4` passed (`5.29s`).

### Batch D — Zustand + IndexedDB, Numeric Stock, Integer Paise & Order Snapshots
- Installed approved dependency `zustand`.
- Migrated `src/data/items.js`: preserved all 23 IDs, converted `price`/`mrp`/`FREE_DELIVERY_MIN`/`DELIVERY_FEE` to **integer paise**, added numeric demo `stock` (`lipbalm: 0`, `batteries: 0`, in-stock `5–24`), updated `formatINR(paise)` and `computeBill`.
- Updated `src/data/filters.js` to compare rupee slider bounds accurately against integer paise prices.
- Added zero-dependency `src/store/idbAdapter.js` (`quickai-db` v1, migration hook, graceful unavailable-IDB fallback, atomic `commitOrderAndClearCart`, **no** `sessionContext` object store).
- Added `src/store/useQuickAiStore.js` (Zustand): durable hydration, stock-capped cart mutations, wishlist, address book CRUD + default selection, onboarding completion, immutable `OrderItemSnapshot` creation, duplicate-submission lock, memory-only `sessionContext` + reset, and full `resetDemoData()`.
- Wired `src/App.jsx` to `useQuickAiStore` (orders persist in IndexedDB and are never cleared by `resetToHome()`).

## Phase 2 Verification Results (Verified)
- **Production build (`npm run build`):** Exit `0` (`2.38s`) — `index.html` `0.78 kB`, CSS `62.04 kB` (`11.40 kB` gzip), JS `300.21 kB` (`80.93 kB` gzip).
- **Vitest (`npm run test:unit`):** Exit `0` — **2 files passed, `12/12` tests passed** (`2.66s`).
- **Playwright E2E (`npm run test:e2e`):** Exit `0` — **`1/1` passed** (`11.6s`), zero `ENOENT` warnings. Covers onboarding, `320/375/768/1440px` zero-overflow assertions, search, Product Detail + alternatives, add to cart, checkout receipt, simulated tracking, and reload persistence of onboarding + order snapshot.
- **Responsive & a11y audit (`test-results/phase2-screenshots/audit-metrics.json`):**
  - Horizontal overflow: **`0px`** at `320×568`, `375×812`, `768×1024`, `1440×900`.
  - Focus ring (search input): **`2px solid rgb(37, 99, 235)`** (`#2563EB`) at all 4 viewports (baseline was `outlineStyle: none`).
  - `imagesWithoutAlt`: **`0`** at all 4 viewports.
  - Desktop sidebar (`1440px`): **`true`** (`false` on mobile/tablet).
  - `buttonsUnder44pxCount`: `24/113` (down from `56/67`): 23 are product card title buttons (`h: 24px`, paired with `120px+` image hit area) and 1 icon button (`Voice preview`, `40×40px`).
- **Before/after screenshots:**
  - Before: `test-results/baseline-screenshots/{onboarding-375x812,home-375x812,home-768x1024,home-1440x900}.png`
  - After: `test-results/phase2-screenshots/{onboarding-375x812,home-320x568,home-375x812,home-768x1024,home-1440x900,product-detail-1440x900,cart-1440x900}.png`

## Minor Observations Recorded (Not Blocking Phase 2)
- `onboarding-375x812.png`: `"Browse as Guest"` link sits just below `812px` fold on mobile (reachable via scroll).
- `product-detail-1440x900.png` & `cart-1440x900.png`: captured mid-`220ms` `animate-slide-in-right` fade transition.
- `Voice preview` icon button inside search bar is `40×40px` (`4px` below `44px` target).
- Product images in `public/images/` remain unoptimized PNGs (`14.2 MB` total).

## Unresolved Blockers (Batch A Feasibility Gate Still PENDING)
1. **Gemini API zero-cost / billing lock:** Model ID, regional availability, retention terms, and hard `₹0` cap unverified.
2. **Cloudflare Durable Objects free-tier eligibility:** Limits/account access unverified; DO binding omitted from `wrangler.jsonc`.
3. **Genuine AI spike (E/F/G):** Not executed; Live AI remains disabled (`LIVE_AI_ENABLED=false`). Sample Input must never use fixtures.
4. **Legacy `freebuff-site.json`:** Retained pending Cloudflare Workers deployment confirmation.

## Next Steps
1. Owner review & approval of Phase 2 (B, C, D) diff and screenshots before committing.
2. Resolve Batch A feasibility gate (Gemini billing protection + Durable Objects free-tier check) before starting **Batches E–G (AI Orchestrator, Voice/Camera & 3 Modes, Smart Shopping)**.
3. Tighten onboarding vertical spacing (`375×812` fold), enlarge `Voice preview` button to `44×44px`, and optimize PNG assets during QA/polish (**Batch I**).
