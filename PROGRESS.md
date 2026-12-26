# QuickAI — Progress & Decision Log

## Batches E–G · 2026-12-26 · base `68aa401` · uncommitted

Started clean (`git rev-parse --show-toplevel HEAD`, `git status --short`). Owner authorized local implementation after Batch A. No genuine provider calls, dependency changes, billing activation, deployment or commit. Checked Wrangler and the ignored local flag (boolean only). Both remain false. Public Worker release gate unchanged.

- **E** replaced the separate modal flows with a persistent in-memory assistant. Mode changes explicitly reset the conversation. Offline Demo is the local default. Live and Sample use only same-origin Worker requests and cannot fall back to fixtures. Added cancellation, reset, retry, clarification, quota, progress and timeout handling. Extended the shared validator and Worker output schema for proposed add/remove/replace operations. The Worker never edits carts. Initial operation-history regression fixed. `npm.cmd run verify` passed build and 45/45 Vitest. After narrowing an ambiguous reset selector, `npm.cmd run test:e2e` passed 2/2 Chromium.
- **F** added editable browser speech, camera capture, preview, retake, upload and bundled sample photo. Explicit submission only. Discarded media stays out of storage. Close, capture, navigation and reset release tracks. Unsupported and denied states preserve manual entry. `npm.cmd run verify` passed build, 45/45 Vitest, 4/4 Chromium.
- **G** added review of local catalogue lines, recipe examples, explicit pantry selections, quantity controls, alternatives and smaller baskets. The budget applies to the projected whole bag including delivery. Confirmation checks the session, revision, operations, quantities, stock, current price quote and budget before a single cart update using existing IndexedDB persistence. Offline matching covers examples and catalogue keywords only. Budget and household extraction supports common numeric forms and the breakfast example. No dietary verification.
- Mocked journey used an edited breakfast transcript for two under ₹300, bread photo, manual pantry selection and text refinement. The client excluded repeated bread, calculated ₹59 for milk and ₹93 after increasing to two, and required confirmation. Camera tests use a synthetic canvas stream. No device permission prompts, real speech service or live Gemini schema compatibility tested. Hosted Free capacity and release review remain pending. The Worker provider timeout can end a request at 15 seconds before the UI's 30-second limit.

### Final E–G verification

- `npm.cmd run verify` passed production build, Vitest 55/55 and Playwright Chromium 7/7, including baseline commerce, denied permissions, malformed upload, camera release, stale reset, quota, invalid response, timeout, explicit confirmation and delivery-inclusive budget checks. `git diff --check` passed with Windows line-ending warnings only.
- Checked assistant overflow and keyboard access to confirmation with reduced motion at 320, 360, 375, 393, 430, 768, 1024, 1280 and 1440 px. Fixed a test that refocused an already focused button after scrolling. It now uses Tab from the preceding select and checks focus, outline, full visibility and clickability.
- Visually inspected Offline Demo review captures at `test-results/assistant/review-375.png`, `test-results/assistant/review-768.png` and `test-results/assistant/review-1440.png`. Initial full-page capture placed the fixed nav across products. Recaptured at document height after viewport checks. Final controls, totals and navigation are unobstructed. Generated files are in Playwright's ignored output directory. No real-device, 200% zoom, screen reader or full WCAG audit.

## Earlier Batch A evidence

Date: 2026-12-26 | Checkpoint: `75fbcbc` | **Batch A local genuine AI protocol PASS. Hosted Free capacity remains pending.**

- Owner confirmed Free tier, no linked billing account and zero prior requests/input/output tokens. Authorized this bounded test. Local SQLite startup needed sandbox escalation before any provider call. Ran `tests/feasibility.js` via a one-off Node stdin harness using the local Worker handleAi with a temporary in-memory test override and Miniflare SQLite AiQuota. No browser or microphone involved.
- Exactly 3 genuine gemini-3.5-flash-lite requests, no retries or substitutions. All provider and Worker statuses 200. All responses passed Worker and client schema checks and expected catalog IDs. Times include client validation. Totals use computeBill with delivery and savings.

| Synthetic input | IDs | Result | Latency |
| --- | --- | --- | --- |
| Breakfast transcript for two under ₹300 | milk, bread | ₹104 | 2257 ms |
| Bundled bread PNG | bread | Recognized | 2099 ms |
| Skip pantry item, keep budget | milk | ₹59 | 1160 ms |

- All within targets (5 s transcript/text, 10 s image). Image input carried voice history. Refinement carried both summaries and explicit pantry bread from the harness. This tests supplied context, not autonomous pantry inference. Store subscription and cart identity checks detected zero cart mutations. No API failures.
- Finally reset in-memory LIVE_AI_ENABLED=false and verified .dev.vars and Wrangler remained false. Public gate unchanged. No billing activation, deployment or commit. Earlier local suite results below were not rerun.

### Earlier blocked attempt (superseded)

- Started clean. Owner confirmed Gemini Free tier. No account evidence available here for remaining gemini-3.5-flash-lite quota or an unlinked billing account with restricted upgrades. Hosted Cloudflare Free capacity also remains unverified. Kept LIVE_AI_ENABLED=false in both local vars and Wrangler. No billing changes or deployment.
- Sent 0/3 genuine requests, zero retries, ₹0 incurred. Voice transcript breakfast for two under ₹300, bread recognition and contextual refinement all skipped. Each latency is N/A. Genuine schema acceptance, IDs, fee-inclusive totals, context continuity and cart integrity remain untested. No provider error was observed.
- `npm.cmd run verify` initially failed on sandbox directory access. Authorized rerun passed production build, Vitest 45/45 (including local atomic quota tests, synthetic three-turn cart checks and quota denial without retry), Playwright Chromium 1/1 responsive shopping and accessibility smoke. No manual UI audit. `git diff --check` passed.

## Batch A adapter and feasibility rehearsal — 2026-12-26 (historical)

- Verification: first suite run hit Vitest's unsupported import.meta.resolve. Switched to Node createRequire. `npm.cmd run test:unit -- src/test/worker.test.js` passed 32/32 before adding the quota-stop scenario. Final `npm.cmd run verify` passed production build, 45/45 Vitest (33 Worker) and 1/1 Chromium shopping, persistence, responsive and accessibility smoke at 320/375/768/1440px. `git diff --check` passed. No separate manual UI or real-device review.

- Preserved the preflight edits from the working tree at `0907d8b`. Supersedes the text-only and 3.8 Flash notes below. No UI, commerce, deployment, quota or release flag changes. Public Live and Sample remain blocked by the release gate and `LIVE_AI_ENABLED=false`.
- Pinned `gemini-3.5-flash-lite` with [Interactions structured JSON](https://ai.google.dev/gemini-api/docs/structured-output) and [inline image input](https://ai.google.dev/gemini-api/docs/image-understanding). Requests disable interaction storage, tools and retries. Provider timeout 15 s, output 1024 tokens and 64 KiB. Independent validation on both sides rejects unknown fields, invented IDs, invalid stock/quantities, duplicate products, confirmation overrides and all operations. Read-only suggestions cannot change the cart. A future mutation flow still requires explicit user confirmation and revision checks.
- Input contract: POST JSON for text or editable voice transcript. For photos send binary JPEG/PNG/WebP with matching Content-Type and base64 UTF-8 JSON in X-AI-Input. Treat headers as sensitive and exclude from logs. Metadata ≤4096 bytes, text ≤500 characters. No raw audio, provider history IDs, durable media or server sessions. Images capped at 5,000,000 bytes, 2048 per axis and 1,048,576 pixels. Check signatures, frame dimensions and container structure before Photon WASM decode. Reject animations, unsupported variants and compressed PNG metadata. Verify decoded dimensions, re-encode JPEG at quality 85 without source metadata, free the image. No orientation correction. Decode cost against hosted Free CPU/memory limits remains unverified.
- Added `@cf-wasm/photon` via `npm.cmd install @cf-wasm/photon --ignore-scripts --no-audit --no-fund --fetch-retries=0` and declared the already locked esbuild 0.25.12 for local Worker test bundling. Miniflare loads the Worker with compiled WASM and blocks outbound traffic. Real image decoding tested locally with Photon in Node.
- `src/lib/ai-session.js` validates paise budget, people count, dietary preferences, pantry IDs, three recent source/intent/product summaries and current cart snapshot/revision. Only validated summaries enter memory. Session reset, competing results and changed cart revision invalidate late turns. No automatic pantry changes from model output.
- `tests/feasibility.js` prepares the three steps below with an injected transport, the bundled bread PNG, an isolated empty session and synthetic transcript. Stops on failure, checks expected IDs and fee-inclusive totals, reports timing and resets memory. No default network transport. Test timings from mocks do not establish provider latency, recognition quality or speech support.
- Pending before any authorized genuine run: verify unbilled Free project lock, access and remaining model quota, Cloudflare Free capacity, audience and privacy requirements. Review release gating separately. Actual schema acceptance, hosted resource usage and genuine multimodal performance are unverified. No provider requests, billing changes, deployment or commit.

## Batch A preflight — 2026-12-26 (historical)

- Started clean on main (`git status --short --branch`, `git rev-parse --short HEAD`). `git check-ignore -v .dev.vars` matched .gitignore line 10 and `git ls-files -- .dev.vars` returned nothing. Local Node parseEnv checks returned booleans only. Key present, distinct quota secret ≥32 trimmed characters, both differ from example, origins populated. Validity, restrictions and entropy unverified. Local vars and Wrangler keep LIVE_AI_ENABLED=false. Release gate remains closed.
- [Google model card](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite) confirms stable `gemini-3.5-flash-lite`, image input and structured outputs. [Standard pricing](https://ai.google.dev/gemini-api/docs/pricing#gemini-3.5-flash-lite) lists free-tier input and output. Decision: preserve current runtime during verification. Before genuine testing, align the 3.8 Flash pin, configure schema-constrained JSON (currently prompt plus runtime validation), verify Interactions compatibility and satisfy account/privacy checks below. No unbilled project lock, remaining entitlement or hosted SQLite access independently confirmed.
- `npm.cmd run verify` passed after sandbox access retry and explicit Miniflare module registration. Build passed, Vitest 36/36 (24 Worker), Chromium 1/1 responsive shopping and accessibility smoke. No separate manual UI audit. Local workerd returned 503/no-store for both modes with outbound traffic blocked. SQLite admitted 5/8 from one client then 15/32 across four more. All remaining requests including a fresh sixth client returned 429. Limits are 5 per rolling minute and 20 globally per UTC day. Clock rollover used simulated storage. Validation, fail-closed behavior, timeout and response tests used mocks. No genuine calls, deployment, billing changes or commit.

### Bounded feasibility protocol — prepared only

After explicit authorization and gate review, use one local Worker session, synthetic data and three sequential attempts maximum including failures. No retries, fallback models, tools or cart writes. Reserve before each call. Use store=false, 15 s per call, 1024 output tokens and 64 KiB response maximum. Stop on first error, quota denial or invalid response. Record only case, model, browser, latency and outcome. Require strict catalog validation and empty operations throughout.

1. Text or edited synthetic transcript, ≤500 characters. “Plan breakfast for two under ₹300 including fees with milk and bread.” Expect build_cart with known IDs. Check stock and fee-inclusive total locally. Target <5 s. This does not test speech recognition.
2. Image, same session. “Which ingredient do I already have?” Use public/images/bread.png (732624 bytes, 829×829 by header). Require PNG signature and successful bounded decode ≤1 MiB, 1024×1024 maximum before use. Expect bread. Target <10 s.
3. Text refinement. “Skip what I already have and keep the original budget.” Pass only validated memory fields (two people, 30000 paise, prior IDs, pantry bread), ≤4096 bytes including request. Expect milk without bread, within budget including fees. Target <5 s. Reset locally and check context cleared without another call.

Image and shared context require future validated transport and bounded decoding. Current text-only route rejects extra fields. Do not bypass it or use Offline Demo as evidence.

## Decision Log
| Date | Decision | Rationale / Scope |
|---|---|---|
| 2026-12-26 | Hosting: **Cloudflare Workers direct** | `wrangler.jsonc` preserving `worker/index.js` SPA asset routing. `freebuff-site.json` left untouched until deploy migration. |
| 2026-12-26 | Atomic quotas: **Durable Objects** (published Free limits verified) | SQLite binding configured locally. Account verification pending. |
| 2026-12-26 | Live AI gating: **Disabled** until billing protection verified | `LIVE_AI_ENABLED=false`. Phase 2 keeps Live AI disabled; AI modals labeled **Offline Demo Mode** fixtures only. |
| 2026-12-26 | Product IDs & data migration | All 23 product IDs preserved (`milk`, `bread`, etc.). Migrated to integer **paise** and numeric demo `stock` in Batch D. |
| 2026-12-26 | Typography | **Manrope + Inter**; `JetBrains Mono` permitted strictly for thermal receipts (`ReceiptStage`). `League Gothic` removed from `index.html` and UI. |
| 2026-12-26 | Session context | Strictly **memory-only** in Zustand store; never created as an IndexedDB object store. |

## Completed — Batch A Setup (Committed at `800c8d8`)
- Baseline verified (`quickai-baseline-v1` at `769bf4b`).
- Specs reconciled (`docs/AI_BEHAVIOR.md`, `ARCHITECTURE.md`, `DATABASE.md`, `DESIGN_SYSTEM.md`, `IMPLEMENTATION_PLAN.md`, `PRD.md`, `SECURITY.md`).
- Dev/test tooling (`vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@playwright/test`, `wrangler`), `wrangler.jsonc`, `.dev.vars.example`, and baseline screenshots verified.

## Completed — Accelerated Phase 2 (committed at `fb5d49f`)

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

## Batch A follow-up — 2026-12-26 (0907d8b, historical)

**Gate remains pending.** Verified clean starting tree on main at `fb5d49f`. B–D share that commit. No changes to UI, commerce or deployment. Retain `freebuff-site.json` until hosting migration.

### Published terms reviewed

- [Gemini standard pricing](https://ai.google.dev/gemini-api/docs/pricing) lists free input and output for candidates `gemini-3.8-flash`, `gemini-3.6-flash`, `gemini-helium` and `gemini-4-hydrogen`. The local adapter pins 3.8 Flash. [India is listed](https://ai.google.dev/gemini-api/docs/available-regions). Project entitlements and effective rate limits remain unknown.
- [Billing](https://ai.google.dev/gemini-api/docs/billing) requires billing setup to upgrade. Prepay and project caps can overrun due to processing delays. Require a dedicated Free project with no billing account attached and controlled upgrade permissions. No paid fallback or automatic upgrade. Quotas alone cannot guarantee ₹0.
- [Gemini terms](https://ai.google.dev/gemini-api/terms) permit product improvement and human review on unpaid inputs and outputs. Exclude sensitive and personal data. Verify professional/business purpose, 18+ audience and supported regions before use. Serving EEA, UK or Swiss users requires paid services, so exclude those uses at ₹0. A public consumer demo is unresolved.
- [Interactions](https://ai.google.dev/gemini-api/docs/interactions) defaults to one day of Free interaction storage. Request `store:false`. Separate [abuse monitoring](https://ai.google.dev/gemini-api/docs/usage-policies) retains prompts, context and outputs for 55 days. No deletion guarantee.
- [Workers Free](https://developers.cloudflare.com/workers/platform/limits/) allows 100,000 requests/day. [Durable Objects Free](https://developers.cloudflare.com/durable-objects/platform/pricing/) requires SQLite. Daily allowances are 100,000 requests, 13,000 GB-s, 5 million rows read and 100,000 written. Storage is 5 GB total and [1 GB per object](https://developers.cloudflare.com/durable-objects/platform/limits/). Exhaustion can interrupt service. No account access verified.

### Decisions and local verification

- Hard release gate plus `LIVE_AI_ENABLED=false` blocks Live and Sample. Offline Demo remains unchanged. Future same-origin POST `/api/ai` accepts only mode (live/sample) and text (500 characters, 4096-byte body). No media until bounded decoding is proven. Pinned [Interactions request](https://ai.google.dev/gemini-api/docs/text-generation), 15 s provider timeout, 1024 output tokens, 64 KiB response cap, no tools or cart operations. No raw prompt or media logging.
- One SQLite-backed object uses transactional KV. Conservative local trial ceiling of 20 reservations per UTC day shared across both modes, plus 5 per rolling minute per HMAC of Cloudflare client IP. Failed upstream attempts count. Recent pseudonyms expire logically after one minute and are pruned on the next accepted write. No raw IP stored. This ceiling is independent of provider limits.
- `npm.cmd run verify` (build, test:unit, test:e2e) passed after resolving sandbox access and adapting to Wrangler's installed Miniflare options. Production build passed, Vitest 36/36 including 24 Worker tests, Playwright Chromium 1/1. Local SQLite accepted 20 of 40 concurrent/burst attempts across five clients. Provider mocked only. No new manual audits, real API calls, billing activation or deployment.

### Owner verification required before proceeding

Confirm the unbilled Free project, model access, available quota, eligible audience, privacy disclosure and Cloudflare Workers Free account with SQLite access and remaining capacity. Later supply a restricted `GEMINI_API_KEY` and independent random `QUOTA_SECRET` (32+ characters) only via ignored local vars or Worker secrets. Configure exact `ALLOWED_ORIGINS`. Never send secrets in chat or Git. A controlled genuine text, voice transcript, image and context spike, account-level quota verification and release review are still pending. Keep E–G blocked.

## 2026-12-26 - Batch H receipt refinement

- Decision: Owner-approved receipt-only #F0E4CA stock, serif heading, subtle grain, creases and straight shaded edges. Replaced decorative barcode and clipped lines with a semantic snapshot table. Existing bag settles above the sheet with reduced-motion support. Added native final review for address, delivery, totals and demo payment before confirmation.
- Ran `npm.cmd run verify *> verify-h.log` outside sandbox after Vite config access failed. Build passed, Vitest 55/55, Chromium Playwright 7/7. Checked receipt fit at 320, 360, 375, 393, 430, 768, 1024, 1280 and 1440px, review total, named rows, motion preference and simulated tracking. Manually inspected receipt screenshots at 320 and 1440px for alignment and readability.
- Pending physical mobile, 200% zoom, manual keyboard and screen reader checks. No live AI verification.

## Batch H2 · 2026-12-26 · working tree based on b9e2e6d

Started from clean QuickAI-App (`git rev-parse --show-toplevel`, `git log -1 --oneline`, `git status --short`). Owner requested no commit or push. No new dependency, AI provider traffic, billing or deployment. Checked LIVE_AI_ENABLED=false in wrangler.jsonc and .dev.vars. AI tests use local fixtures or mocks.

### Screen inventory and decisions

- Entry and setup. Split automatic splash from phone/guest sign-in. Reused demo OTP fields and added a 30-second resend, location permission, manual address, skip, notifications, Maybe Later, skip, completion and Go to Home. Guest goes directly to Home. Session storage holds the current step only. Phone and OTP are transient. Existing IndexedDB flag bypasses sign-in for returning users.
- Discovery. Home has address selection, microphone entry to the assistant, search, categories, offers, catalogue picks, sample best sellers, Buy Again and Recently Viewed. Categories and Wishlist reuse existing product controls. Search reuses the HomeStage results and filter components with its own state, suggested/recent searches, clear history, no results, native sorting and brand, size, discount and price filters. Recent queries and views are in memory. Bought Together uses actual local order pairs where available. Similar Products uses the catalogue aisle.
- Product detail. One PDP with downward close, wishlist, search, share/deep link, image, attributes, expandable information, local price comparisons, alternatives, sticky quantity/price and View Cart. Removed speculative shelf lives and discounted twin packs. Catalogue supplies one photo and one unit per SKU, so no gallery dots or invented variant selectors.
- Assistant. Existing text, speech, camera, upload, offline examples, clarification, review, confirmation, error and retry screens retained. Product links added to proposal review. Conversation stays in memory. Live and Sample remain gated.
- Shopping. Cart, saved address, delivery preference, payment choice, editable Final Review and searchable Add more products sheet. Quantity changes use Zustand and existing integer-paise calculations. Payment and slot are UI choices only. Review confirms the current cart using the existing guarded snapshot transaction.
- Orders. Separate Order Confirmed and Track Order, printed HTML receipt and simulated timeline. Reused the bag PNG with a clipped foreground, catalogue imagery and reduced motion. One animated photo per distinct SKU, with exact quantities in the text. Longer orders overlap in the illustration. Receipt paper alone uses aged cream and serif type.
- Account. Profile, local order history, addresses, wishlist access, payment disclosure, preferences and reset retained.
- Navigation. Browser history stores screen identifiers and depth. On confirmation a new history generation prevents submitted reviews from reopening. Main screens keep navigation and search state. Dialogs use close controls, PDP uses the chevron and the automatic splash has no arrow. Fixed the Categories desktop arrow and the layout grid at increased font size.

### Verification and limitations

Commands included `npm.cmd run build`, `npm.cmd run test:e2e -- baseline`, `npm.cmd run test:e2e -- h2 baseline`, `npm.cmd run test:e2e -- h2 -g onboarding --timeout 20000`, `npm.cmd run verify` and `git diff --check`. Final build passed, Vitest 55/55 and Playwright Chromium 13/13 passed. Corrected test timing for the automatic splash, an ambiguous subtotal selector and search history shifting controls on blur.

| Checkpoint | Result | Evidence |
| --- | --- | --- |
| H2-A | PASS | Inspected start, middle and end at three widths for splash, purchased milk and bread entering bag and HTML receipt printing. Checked reduced motion and immutable snapshots. |
| H2-B | PASS | Empty review disables confirmation. Re-added milk, checked ₹59 including delivery, ₹612 with free delivery at 18-unit stock limit, disabled increase, decreased and matched receipt total. Payment retained on reopening. |
| H2-C | PASS | Tested all 23 PDP links for name, price and availability. Checked wishlist, mocked share URL, cart and close. |
| H2-D | PASS | Guest, phone, OTP, address, setup reload, completion, no results, clear history, price sort, brand, size and discount filters. |
| H2-E | PASS | Disabled root Back, main tabs, desktop Categories, PDP return to search and browser Back through order screens to Home. Assistant keyboard and commerce regressions passed. |

Additional inline Node Playwright check against preview used a controlled clock for resend and emulated location and notification grants. At 320px and 200% root text size, Home, search, PDP, cart, review, confirmation, receipt and tracking had zero document-level horizontal overflow. Receipt widths tested at 320, 360, 375, 393, 430, 768, 1024, 1280 and 1440px.

Manually inspected 57 screenshots in `test-results/h2/{375,768,1440}-*.png` via contact sheets `test-results/{375,768,1440}.png`. Names include splash, confirmed and receipt with start/middle/end suffixes (paused CSS animations), onboarding, otp, location, notifications, ready, home, search, product, review and receipt-scaled. Corrected a lingering toast, product overlap and enlarged navigation icons. Other evidence in `test-results/phase2-screenshots/` and `test-results/assistant/`. Local outputs are cleared on the next run.

Limits: Chromium emulation only. No physical-device, screen reader, full WCAG or native OS sharing audit. No real SMS, geocoding or notification delivery. Root font scaling does not enlarge every legacy fixed-pixel label. Individual controls and all history permutations were not exhaustively tested at enlarged sizes. No live AI claims. Changes remain uncommitted.

## Batch H3 · 2026-12-26 · uncommitted on top of H2

Verified QuickAI-App at b9e2e6d with `git rev-parse --show-toplevel HEAD` and `git status --short`. Preserved the existing uncommitted H2 changes. No dependency changes, commit, push, deployment, billing or genuine Gemini requests. Checked only the enable flag in local vars. LIVE_AI_ENABLED=false in both configuration locations.

### Diagnosis and decisions

- H3-A. No local listener was detected on 4173, 5173 or 8787 at preflight. Vite has no API proxy. During tests a local HEAD to /api/ai on port 4173 returned 200 text/html (the SPA fallback). The old client used one generic error for unmapped HTTP failures and treated every 503 as disabled. The Worker has a separate closed feasibility gate and false environment flag. That gate now returns a safe AI_DISABLED code before provider access. The client distinguishes disabled, missing/temporarily unavailable service, network, quota, provider, timeout and invalid responses. Retry is offered for transient errors. Text, history and image preview survive request failures. Offline requires an explicit choice.
- H3-B. One conversation with a shared media/text composer, editable suggestions, local order repeat, explicit cart confirmation and contextual disclosure. Mode testing is exposed only in a development build. Offline messages remain labelled when switching back. Media still requires explicit submission and is released on navigation/reset. Empty conversation log remains accessible. Fixed narrow header wrapping after visual inspection.
- H3-C. One shared picker and validation function for cart, review and submission. Standard captures no promised date. Later today and Scheduled use browser-local calendar dates and two-hour windows starting every two hours from 08:00 to 20:00. Chose seven future days. Slots close at their start. Refresh every 15 seconds and on focus, then validate again on confirmation and in the store. A new copy of type, date and start/end hours is stored with the order in IndexedDB. Prior orders without delivery data have no invented window. Displayed on confirmation, receipt, tracking and in order history. Elided duplicate review copy when editing.

### Evidence

Final `npm.cmd run verify` passed production build, Vitest 59/59 and Playwright Chromium 15/15 including H2 regressions. `git diff --check` passed. Targeted runs included `npm.cmd run build`, `npm.cmd run test:e2e -- delivery assistant --timeout 25000`, `npm.cmd run test:e2e -- delivery` and `npm.cmd run test:e2e -- assistant -g availability`. Fixed an inaccessible empty log and corrected ambiguous test locators and locale punctuation, then reran verification.

| Checkpoint | Result | Evidence |
| --- | --- | --- |
| H3-A | PASS | Mocked disabled 503, bare 503, 404, quota 429, provider 502, aborted network, malformed response, timeout and successful retry. Checked retained history, draft, photo preview and explicit offline choice. |
| H3-B | PASS | Production mode controls absent, editable transcript and photo history, camera release, keyboard review, reset and explicit cart confirmation. Supplemental 320px local Chromium run repeated the previous order with zero AI requests. |
| H3-C | PASS | Tested Standard, missing choice, expired and last daily window, midnight/year rollover, seven-day limit, review date/slot changes, quantity edits, persisted snapshot after reload and downstream screens. Supplemental 320px check removed the final product and added another while preserving the selected window. |

Manually inspected 27 captures at 375, 768 and 1440px in `test-results/h3/{welcome,disabled,offline,later,review,confirmation,receipt,tracking,history}-{width}.png`. Contact sheets `test-results/h3/{assistant,delivery}-{width}.png` and additional `test-results/h3/assistant-320.png`. These local outputs can be cleared by the next Playwright run.

Remaining limits: Chromium emulation only. No physical-device or screen-reader audit. AI success is mocked and the standalone Vite preview cannot serve the Worker. No real provider capacity, delivery inventory or dispatch verified. Delivery times use the ordering browser's local calendar. Standard has no assigned window. No commit or push.

## Batch H4 · 2026-12-26 · uncommitted over H2/H3

Checked `git rev-parse --show-toplevel` and `git status --short` in QuickAI-App before edits. Preserved existing H2/H3 work. No genuine provider requests, credential changes, quota changes, billing, deployment, commit or push.

### Diagnosis and decision log

- The browser posts to same-origin /api/ai. Wrangler routes it to worker/index.js before assets. The installed Wrangler loads configured vars first and overlays .dev.vars. The local string was exactly true and the origin allowlist included http://127.0.0.1:8787. The entry point always passed feasibilityVerified=false. The first proxy check therefore emitted 503 AI_DISABLED before origin checks, quota reservation or Gemini. Earlier genuine feasibility tests supplied an in-memory override directly to handleAi. The H3 frontend correctly recognized the code. A separate hardcoded desktop navigation notice also claimed AI was disabled regardless of the response.
- Permit the verified local path only on loopback hostnames. Keep the strict string 'true' check and public gate. Leave wrangler.jsonc at false. Restored only LIVE_AI_ENABLED=false in the ignored .dev.vars before changing the entry point. Verified disabled state again using Node parseEnv. No changes to provider, validation, timeout or Durable Object logic.
- Native modal dialog for camera/gallery with Escape and focus return. Camera denial or missing API provides a gallery shortcut. Keep preview, discard, retake, speech editing, shared history and four quick actions. Removed permanent offline controls and desktop notice. Continue Shopping opens product search through existing app navigation. Development tools retain explicit demo and sample selection. Only transient errors offer Retry.

### Controlled genuine test for the owner only (not run)

1. Verify Free tier, billing protection and sufficient remaining quota for gemini-3.5-flash-lite. Stop if uncertain. Stop any old local Wrangler process with Ctrl+C. From QuickAI-App run `npm.cmd run build`.
2. Verify the ignored .dev.vars contains the Worker key, quota secret and exact allowed origin http://127.0.0.1:8787 without printing their values. Change only LIVE_AI_ENABLED to true locally. Run `npm.cmd run worker:dev -- --local --ip 127.0.0.1 --port 8787`. Use that URL for the UI, since standalone Vite preview lacks the Worker.
3. Browse as guest, open Ask QuickAI and use an empty cart. Send Plan a meal once (or speak and edit the breakfast request for two under INR 300). Check the same-origin POST status and review the suggestion without confirming. Camera → Choose from gallery → public/images/bread.png → Send photo. Mark bread in the pantry if recognized. Send the skip-pantry refinement once. Check retained budget, excluded bread and unchanged cart. Stop at the first failure or after three submissions. Do not retry, capture secrets or export network traces.
4. Even on failure stop Wrangler, reset LIVE_AI_ENABLED=false in .dev.vars and restart locally if needed. Confirm a disabled submission offers Continue Shopping without a provider request. Keep deployment disabled.

### Verification

Final `npm.cmd run verify` passed production build, 68/68 Vitest and 16/16 Chromium Playwright tests. Sandbox blocked esbuild config access initially, so ran outside the sandbox. Two earlier browser runs passed 15/16 while correcting a test locator that matched hidden search fields. Final locator uses the accessible product searchbox. `git diff --check` passed with Windows line-ending warnings only.

| Check | Result | Evidence |
| --- | --- | --- |
| H4-A | PASS | Synthetic Wrangler precedence test, strict flag variants, disabled public route, enabled local ask → Worker → mocked provider → client validation for voice transcript, PNG and text. Quota, timeout, invalid response, network and provider failure coverage. |
| H4-B | PASS | Gallery chooser, invalid upload, denied and unavailable camera, synthetic capture, retake, release, preview and discard. Escape restores focus. Edited transcript, pantry history, keyboard confirmation and responsive review from 320 through 1440px. |
| H4-C | PASS | Production controls absent, explicit local fixture test, retained history and draft, transient retry, Continue Shopping to product search with two confirmed items retained. |

Visually inspected welcome, photo selection and unavailable states via a PowerShell contact sheet at 375, 768 and 1440px. Removed stale desktop notice found during inspection. Screenshots in `test-results/h4/{welcome,sheet,disabled}-{320,375,768,1440}.png` and `test-results/assistant/review-{375,768,1440}.png`. Playwright clears local outputs on rerun.

Limits include Chromium emulation, synthetic media and mocked provider calls. No physical device, screen reader, live Wrangler-to-Gemini exchange, replacement credential validity, current capacity or hosted release verification. Browser tests intercept the API at Vite preview. Worker integration tests invoke the entry point in process.

## Batch H5 · 2026-12-26 · local 502 diagnosis

Verified QuickAI-App and HEAD b9e2e6d with `git rev-parse --show-toplevel HEAD` and `git status --short`. Preserved H2–H4. Only diagnostic handling, Worker tests and this log changed for H5, plus the requested ignored enable flag reset. No provider calls, billing, deployment, commit, push or UI changes.

### Evidence and decisions

- **Genuine root cause unresolved.** The reported 3410 ms and 1065 ms do not identify a failing branch. For a proxy-generated 502 the enable gate, binding presence checks, origin, request validation and atomic reservation already passed. Neither missing configuration (503), quota denial (429) nor the normal Worker abort path (504 after 15 seconds or cancellation) explains that status. The assistant gives every 502 the same recoverable message. Its separate 30-second deadline is unchanged.
- Compared `git diff 68aa401 -- worker/proxy.js tests/feasibility.js src/lib/ai-session.js` and `git diff --stat 68aa401 -- src/data`. Feasibility uses sample and the normal composer uses live. Both supply mode, source, text and context as JSON or base64 X-AI-Input with binary image. The Worker forwards source, text and context without mode. Same gemini-3.5-flash-lite, POST https://generativelanguage.googleapis.com/v1beta/interactions, Api-Revision 2026-05-20, server-side x-goog-api-key, store false, 1024 output tokens, JSON response_format and catalogue. The schema and instructions now allow proposed add/remove/replace operations where the earlier schema required an empty array. No evidence yet that this change caused either failure. Kept payload and validation intact.
- Successful responses still require completed status, final model_output with exactly one text part, parsed JSON and the shared exact suggestion validator. Unknown or duplicate products, stock violations, malformed quantities, invalid operations and extra fields remain rejected. Cart confirmation remains separate.
- Local boolean-only checks found a populated single API key, trimmed printable token accepted by Headers without embedded whitespace, and a distinct quota secret meeting the trimmed minimum. These checks cannot establish issuer validity, restrictions or model access. Restored LIVE_AI_ENABLED=false in .dev.vars without touching credentials. Wrangler default remains false.

### Local diagnostic codes

Only loopback 502 responses expose a fixed code or numeric upstream status. No logs or raw messages. Public gate unchanged. No automatic retries.

| Code | Interpretation |
| --- | --- |
| API_KEY_INVALID, API_KEY_EXPIRED, API_KEY_*_BLOCKED, SERVICE_DISABLED | Allowlisted provider error detail. Inspect key or service configuration privately. |
| PROVIDER_HTTP_400 / 401 / 403 | Request rejected, unauthenticated or forbidden respectively. A bare 400 or 403 alone cannot isolate the cause. |
| PROVIDER_HTTP_404 / 5xx | Check endpoint or model availability / upstream service failure. Other statuses use the same numeric pattern except 429, which remains 429. |
| PROVIDER_FETCH | Fetch setup or transport exception before a response. |
| PROVIDER_BODY / PROVIDER_TOO_LARGE | Body unavailable or unreadable / exceeded 64 KiB. |
| PROVIDER_JSON / PROVIDER_ENVELOPE | Invalid UTF-8 or outer JSON / unexpected interaction status or output structure. |
| MODEL_JSON / SUGGESTION_INVALID | Model text could not be parsed / parsed suggestion failed schema or catalogue checks. |

### One controlled genuine request for the owner (not run)

1. Confirm Free tier billing protection and remaining quota for one request. Stop if uncertain. Stop any old Wrangler with Ctrl+C. In QuickAI-App run `npm.cmd run build`. Set only LIVE_AI_ENABLED=true in ignored .dev.vars. Run `npm.cmd run worker:dev -- --local --ip 127.0.0.1 --port 8787`.
2. Open http://127.0.0.1:8787 in a fresh private window. Browse as guest, open Ask QuickAI and DevTools → Network. Filter for /api/ai. Enter “Find milk” and press Send once. Do not retry, confirm a cart change or send another turn.
3. Record only HTTP status, elapsed milliseconds and, for 502, the code field from Response. Example synthetic report — HTTP 502, 1200 ms, PROVIDER_HTTP_403. For 200 record success without copying content. Never share headers, payloads, HAR files, screenshots of DevTools or raw responses.
4. Immediately stop Wrangler with Ctrl+C and restore LIVE_AI_ENABLED=false even on failure. Leave the public gate and quota settings unchanged.

Verification passed. npm.cmd run verify completed the production build, 81/81 Vitest and 16/16 Playwright Chromium tests. Thirteen additional mock cases checked local 502 classifications and exact sanitized output, with one reservation and one provider attempt each. Existing valid text, voice, image, timeout and browser regressions passed. git diff --check passed with line-ending warnings only. Manual checks covered code comparison and local configuration booleans. No genuine endpoint or credential verification.

## Batch H5.1 · 2026-12-26 · local terminal diagnostics

Checked `git rev-parse --show-toplevel HEAD` and `git status --short` in QuickAI-App at b9e2e6d. Preserved H2–H5. Reset the ignored LIVE_AI_ENABLED flag to false. No genuine Gemini traffic, credential, quota, release gate, validation or visible UI changes. No billing activation, deployment, commit or push.

### Diagnosis and decisions

H5 returns JSON for a loopback 502. The assistant previously threw on the status without reading that body, then AiHubStage aborted the controller in finally. An inline Node/Playwright Chromium probe with a synthetic 502 and delayed body reproduced missing DevTools Protocol Network.getResponseBody data when aborting immediately. Simply leaving the body unread also failed in the probe. Explicitly awaiting JSON succeeded. The client now consumes JSON 502 replies before cleanup and preserves the existing generic message even when parsing fails. A second loopback probe served the production build at 375px, delayed the mock body by 250ms, observed Retry and retrieved the diagnostic via CDP after exactly one POST. These results demonstrate a mechanism, not proof of the earlier individual browser event or the underlying genuine provider failure.

The Worker emits one console warning for each handled local AI failure before returning the response. Example mock line — `[QuickAI] status=502 code=MODEL_JSON durationMs=250`. Duration measures Worker handling through reply creation. Codes use the H5 classifications plus fixed configuration, throttling, timeout, cancellation or status codes. No inputs, paths, exception text, provider bodies or headers are logged. Successful and non-loopback requests do not emit this diagnostic. Failures before reaching the handler cannot produce this line.

### One controlled request for the owner only

1. Verify Free tier billing protection and remaining quota for one call. Stop any previous Wrangler with Ctrl+C. Run `npm.cmd run build`. Change only LIVE_AI_ENABLED to true in .dev.vars.
2. Run `npm.cmd run worker:dev -- --local --ip 127.0.0.1 --port 8787`. Open http://127.0.0.1:8787 in a fresh private window. Browse as guest, open Ask QuickAI, send “Find milk” once. Do not retry or confirm a cart change.
3. On failure copy only the [QuickAI] line. If absent, note the status and missing line. On success note only success. Stop Wrangler with Ctrl+C and restore LIVE_AI_ENABLED=false even if the request failed.

Verification passed. npm.cmd run verify completed the production build, Vitest 83/83 and Playwright Chromium 16/16. git diff --check passed with line-ending warnings only. Mock tests captured console.warn for 13 failure cases and checked the exact fields, elapsed time, quota source and silence on success and public routes. Physical Wrangler terminal display and genuine provider cause remain unverified. Node parseEnv confirmed the local flag is false.

## Batch H6 · 2026-12-26 · Gemini HTTP 400

Verified `git rev-parse --show-toplevel HEAD` and `git status --short` at QuickAI-App b9e2e6d. Preserved uncommitted H2–H5.1. Checked and reset only the ignored LIVE_AI_ENABLED flag to false. No genuine Gemini calls, credential replacement, UI changes, billing, deployment, commit or push.

### Evidence and decision

The owner observed upstream PROVIDER_HTTP_400 after 2347 ms. This confirms an upstream rejection before successful response parsing or catalogue validation. The prior diagnostic retained neither a rejected field nor a reason beyond HTTP 400. The precise cause remains unconfirmed.

Compared `git diff 68aa401 -- worker/proxy.js` with the successful feasibility version and checked the current assistant serialization, image encoder and shared validation. Model, endpoint, API revision, authentication, store=false, output token cap and input structure match that version. The larger structured operations schema and related instructions replaced an empty-only operations array. There are 23 catalogue IDs. The expanded operation definition includes two catalogue enums, one optional, and three operation types. Google documents that maxItems duplicates the nested schema for each position and that excessive complexity can cause HTTP 400. No unsupported keyword was established.

- [Google structured output](https://ai.google.dev/gemini-api/docs/structured-output#simplifying-complex-schemas) documents JSON text response_format, supported types, required, additionalProperties, enum, minimum, maxItems, nullable types and complexity limits. The REST examples use Api-Revision 2026-05-20.
- [Interactions API](https://ai.google.dev/api/interactions) documents string and content-array input, image data and mime_type, system_instruction and generation_config.max_output_tokens. [Gemini 3.5 Flash-Lite](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite) lists multimodal input and structured output support.

Removed only response_format.schema.properties.operations.maxItems from the outbound payload. This addresses a documented complexity risk while retaining the previously successful items bound, catalogue enums, quantity rules and strict operation objects. The Worker and client still enforce the 23-operation ceiling and reject invalid suggestions. No change to confirmation, timeouts, quotas, origin checks, activation or release gates.

Local 400 diagnostics now recognize SCHEMA_COMPLEXITY from specific complexity phrases and REJECTED_RESPONSE_FORMAT, REJECTED_GENERATION_CONFIG, REJECTED_INPUT, REJECTED_MODEL or REJECTED_SYSTEM_INSTRUCTION from recognized field violations. These are diagnostic hints. Existing key classifications take priority. Unknown errors remain PROVIDER_HTTP_400. No free-form provider text, field paths, user input or credentials are emitted.

### Controlled genuine verification for the owner only (not run)

1. Confirm Free tier billing protection and remaining quota for one call. Stop the previous Worker with Ctrl+C. Run `npm.cmd run build` in QuickAI-App. Set only LIVE_AI_ENABLED=true in ignored .dev.vars.
2. Run `npm.cmd run worker:dev -- --local --ip 127.0.0.1 --port 8787`. In a fresh private window open http://127.0.0.1:8787 and browse as guest. Open Ask QuickAI, enter “Find milk” and send once. Do not retry or confirm cart edits.
3. Record HTTP 200 and whether a suggestion appeared, or copy only the sanitized [QuickAI] terminal line on failure. Stop Wrangler with Ctrl+C and restore LIVE_AI_ENABLED=false even on error. One successful request verifies that example only.

Verification passed. npm.cmd run verify completed the production build, Vitest 91/91 and Playwright Chromium 16/16. git diff --check passed with Windows line-ending warnings only. Checked mocked outgoing text, voice transcript and JPEG image payloads including session context, revision, schema and token cap. Verified sanitized failure classification, valid replacement, rejection of excess operations and unknown IDs, keyboard confirmation and responsive browser regressions. Manually compared the feasibility diff and official docs. Node parseEnv confirmed the local flag is false. Genuine Gemini acceptance and exact original field remain unverified.

## Batch J0 · 2026-12-26 · Cloudflare Workers Free preview preparation

Checked `git rev-parse --show-toplevel HEAD`, `git status --short --branch` and `git remote`. QuickAI-App on main at b9e2e6d tracks origin/main. Preserved H2–H6. J0 changes limited to PROGRESS.md, src/test/worker.test.js and tests/preview/{check-artifacts.js,playwright.config.js,preview.spec.js}. No dependencies, app UI or Wrangler configuration changes. No staging, commit, push, deployment, secret upload, billing action or genuine Gemini traffic.

### Decisions and checks

- Keep the existing production flag false and loopback-only entry gate. The non-loopback test with a true flag checks zero provider calls and zero quota reservations. The workerd test checks disabled live and sample requests return 503 AI_DISABLED, no-store and zero outbound service calls, then independently tests atomic SQLite limits. Actual local .dev.vars verified false. No cloud secrets needed for this preview.
- [Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/) allow 20,000 static files at up to 25 MiB each on Free. Found 30 regular files, largest 1,233,145 bytes. Wrangler reported 32 entries including directories. The 1,620.86 KiB Worker (635.65 KiB gzip) fits the published size limit. Free Worker request limits still apply. [Durable Objects pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/) and [Wrangler migrations](https://developers.cloudflare.com/workers/wrangler/configuration/) support SQLite on Free. Keep v1 new_sqlite_classes AiQuota and binding AI_QUOTA. Disabled assistant calls do not invoke the object.
- Preserve [SPA routing](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/) with dist, ASSETS and run_worker_first for /api/ai. A separate local Wrangler browser test uses the example environment and explicit false override on port 8795. Nested /preview/nested loaded the shell. A disabled assistant submission returned JSON 503 and the terminal printed AI_DISABLED. Continue Shopping opened manual search. Adding milk, navigating directly to /?item=milk, reloading with quantity retained and falling back from an unknown item passed. Arbitrary paths open the SPA, not dedicated tab routes.
- `git check-ignore -v .dev.vars` matched .gitignore line 10. `git ls-files -- .dev.vars` and `git log --all --format=%h -- .dev.vars` returned nothing. [Local secret files](https://developers.cloudflare.com/workers/configuration/secrets/) stay outside dist. The local comparison script checks exact key and quota secret values against Git objects reachable from local refs and index, working release candidates, static assets and dry-run artifacts without printing matched contents. This is not an audit of unrelated or historical credentials, transformed values, remote account settings or remote-only history.

### Local preview procedure (PowerShell, from repository root)

```powershell
npm.cmd run verify
git diff --check
$env:WRANGLER_SEND_METRICS='false'
.\node_modules\.bin\wrangler.cmd deploy --dry-run --outdir .wrangler/j0-dry-run
node tests/preview/check-artifacts.js
.\node_modules\.bin\playwright.cmd test --config tests/preview/playwright.config.js --output .wrangler/j0-test --reporter=list
```

Before any future release, confirm the target Free account, workers.dev availability, Worker name quickai, any existing migration history, and whether pushing main triggers connected deployments. Stop if the target would overwrite an unintended Worker. Do not upload any AI secrets. Account permissions, actual remote migrations, hosted routing, runtime CPU and account usage remain unverified. This prepares a manual shopping preview only. Genuine AI remains disabled and H6 provider acceptance is pending. Hosted validation, release documentation and participant research remain separate.

Local readiness PASS. Production build passed, Vitest 91/91, Chromium 16/16 and Wrangler preview Chromium 1/1. Wrangler 4.177.0 dry run exited successfully with only AI_QUOTA, ASSETS and LIVE_AI_ENABLED=false. Exact-value scan passed including 30 dist and four dry-run files. git diff --check passed with Windows line-ending warnings only. No live URL created.
