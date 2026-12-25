# QuickAI — Progress & Decision Log

Date: 2026-12-26 | Current Batch: **Batch A (Setup Complete; Feasibility Gate Pending)**

## Decision Log
| Date | Decision | Rationale / Scope |
|---|---|---|
| 2026-12-26 | Hosting: **Cloudflare Workers direct** | `wrangler.jsonc` added preserving `worker/index.js` SPA asset routing. Existing `freebuff-site.json` left untouched until deployment migration. |
| 2026-12-26 | Atomic quotas: **Durable Objects** (pending free-tier verification) | Binding intentionally omitted from `wrangler.jsonc` until Worker quota class and free-tier terms are verified. |
| 2026-12-26 | Live AI gating: **Disabled** until billing protection verified | `LIVE_AI_ENABLED=false` in `wrangler.jsonc` and `.dev.vars.example`. |
| 2026-12-26 | AI mode purity | **Sample Input** must use genuine AI via Worker proxy (never fixtures); **fixtures belong exclusively to Offline Demo Mode**. |
| 2026-12-26 | AI cart mutation schema | Strict `operations` array defined in `docs/AI_BEHAVIOR.md` (`add` / `remove` / `replace`); rejects unknown fields including `requiresConfirmation`; mandatory app-side validation & user confirmation. |
| 2026-12-26 | Product IDs & data migration | Existing product IDs preserved (`milk`, `bread`, etc.). Numeric demo `stock` and integer **paise** money migration deferred to **Batch D**. |
| 2026-12-26 | Typography | **Manrope + Inter**; **JetBrains Mono** permitted for thermal receipts only. `League Gothic` removal deferred to assigned UI batches. |
| 2026-12-26 | Session context | Strictly **memory-only** (not an IndexedDB store). |
| 2026-12-26 | Misleading claims cleanup | Deferred to assigned implementation batches (includes `"10 minutes"`, `"11 minutes"` in `HomeStage.jsx:117`, `"Live map"`, `"live prices"`, `"98% match"`, unconditional `"₹40 smart savings"`, hardcoded `"Pallavi"`). |

## Completed in Batch A Setup
- Verified baseline repo root (`C:/Users/91832/QuickAI-App`), clean `main`, tag `quickai-baseline-v1` and branch `backup/quickai-baseline-v1` at `769bf4b`.
- Reconciled specifications across `docs/ARCHITECTURE.md`, `docs/AI_BEHAVIOR.md`, `docs/DATABASE.md`, `docs/DESIGN_SYSTEM.md`, `docs/PRD.md`, `docs/SECURITY.md`, and `docs/IMPLEMENTATION_PLAN.md`.
- Checked Node `v26.15.1` and Vite `6.4.6` engine compatibility before installing dev deps.
- Added `wrangler.jsonc`, `.dev.vars.example`, `vitest.config.js`, `playwright.config.js`, and npm scripts (`worker:dev`, `test`, `test:unit`, `test:watch`, `test:e2e`, `verify`).
- Added minimal baseline smoke tests (`src/test/baseline.smoke.test.jsx`, `tests/e2e/baseline.smoke.spec.js`) and `src/test/setup.js` (includes `matchMedia` and `Element.prototype.animate` jsdom stubs; app code untouched).
- Verified production build (`vite build`): **passed** (`dist/index.html` 0.80 kB, `dist/assets/index-m0GfqYoi.css` 104.22 kB, `dist/assets/index-BRwXIhXV.js` 334.32 kB, 3.14s).
- Verified unit smoke tests (`npm run test:unit`): **1 file passed, 4/4 tests passed** (`vitest v5.1.2`).
- Verified E2E smoke tests (`npm run test:e2e`): **1/1 test passed** (`playwright v1.66.1`, Chromium `161.0.8219.4`).
- Verified local Cloudflare Worker routing (`wrangler dev --local` v4.177.0): `/` → `200 text/html`, `/categories/fresh` → `200 text/html` (SPA fallback with `id="root"`), `/images/bag.png` → `200 image/png` (`723507` bytes).
- Captured baseline screenshots (gitignored in `test-results/baseline-screenshots/`): `onboarding-375x812.png`, `home-375x812.png`, `home-768x1024.png`, `home-1440x900.png`, and `audit-metrics.json`.

## Unresolved Blockers (Batch A Feasibility Gate Still PENDING)
1. **Provider billing protection / ₹0 cap:** Gemini model ID, regional availability, retention terms, and hard billing cap are unverified.
2. **Cloudflare Durable Objects free-tier verification:** Free-tier limits and account access unverified; DO binding not yet added.
3. **Genuine AI voice/image/JSON spike:** Not executed (Live AI disabled; no paid API calls or credentials configured).
4. **Legacy `freebuff-site.json`:** Still present; clarify removal once Cloudflare Workers deploy is verified.

## Baseline Issues Observed (Recorded, Not Fixed in Batch A)
- **Horizontal overflow:** `0px` at `375×812`, `768×1024`, and `1440×900` (`audit-metrics.json`).
- **Layout:** Fixed `375×812` black phone frame in `src/App.jsx` at `768×1024` and `1440×900`; `BottomNav` stays `375px` wide (`63px` tall).
- **Onboarding splash screenshot anomaly:** `onboarding-375x812.png` rendered broken images for `/images/bag.png` and `/images/ai-avatar.png`, accompanied by a `vite preview` stderr `ENOENT: open dist\images\ai-avatar.png` warning even though all 27 PNGs exist in `dist/images/` and `wrangler dev --local` served `/images/bag.png` (`200`, `723507` bytes). Also `QUICK`/`AI` (`League Gothic`) text clips at the right edge of `375px`.
- **Accessibility / Tap targets:** `56/67` visible buttons on Home are `< 44×44px` (e.g. `Wishlist` 40×40, `Profile` 40×40, `Voice search` 32×32, filter chips 36px high). Search input computed focus outline is `outlineStyle: "none"` (missing `#2563EB` `2px` focus ring). `imagesWithoutAlt` on Home = `0`.
- **Tokens & copy:** Legacy `#10B981`, `#F7F5F2`, `#EFECE6` tokens; hardcoded `"Pallavi"`; misleading claims (`"10 minutes"`, `"11 minutes"`, `"Live map"`, `"live prices"`, `"98% match"`, unconditional `"₹40 smart savings"`).
- **Assets & state:** Heavy PNGs in `public/images/` (`14.2 MB` across 27 files); simulated AI (`MicModal`, `CameraModal`, `AssistantModal`); simulated OTP; no IndexedDB persistence or normalized order-price snapshots.

## Next Steps
1. Review and approve Batch A setup diff and baseline verification results before committing.
2. Verify Gemini billing protection / free-tier terms and Cloudflare Durable Objects free-tier limits.
3. Complete Batch A feasibility gate (genuine AI spike or explicit decision to stay Offline Demo-only) before starting **Batch B (Design Foundations)**.
