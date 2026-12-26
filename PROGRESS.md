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
