# QuickAI

[Open the QuickAI portfolio demo](https://quickai.kalwapallavi2356.workers.dev/) · [Try a product link](https://quickai.kalwapallavi2356.workers.dev/?item=milk)

QuickAI is a grocery shopping prototype. You can browse as a guest, compare products, save favourites, review delivery fees and check out with demo payment. Orders, receipts and tracking are simulated. Use sample details only.

**Live AI is disabled in this local build.** The hosted links point to an earlier release. Manual shopping works independently. Catalogue Match checks product names and pack counts locally. It cannot identify photos or plan a meal.

## Try the demo

1. Choose **Browse as guest**. Search for milk, open Fresh Milk and add a pack to the cart.
2. Review the order. A single ₹34 pack costs ₹59 with ₹25 delivery. Confirm the demo order, open the receipt and reload to find the order in Profile.
3. Open **Ask QuickAI** and enter `2 milk and bread under ₹120`. This version defaults to Catalogue Match. On the earlier hosted release, choose **Use Catalogue Match** when offered. The ₹138 proposal exceeds the limit. Decrease milk to one pack to reach ₹104, then explicitly confirm to change the Cart.

The local demo processes shopping lists in the browser without submitting them to the disabled endpoint. Photos stay in preview while you describe an item. The home mic opens editable voice search. Browser speech recognition may use an external service. Use sample data only.

In Cart or final review, select a saved address, choose a simulated delivery window and review the total before confirming. Undo restores the last removed line up to available stock. Profile lets you edit saved addresses and reopen previous receipts. New orders keep their original address and demo payment choice. Older orders can lack those details. Masking hides totals only in Profile history. Tracking stages and issue guidance are local simulations.

## How it works

- React, Vite and Tailwind provide the interface. Zustand manages state. IndexedDB keeps shopping data in this browser. Clearing site data removes it. There is no cross-device account sync.
- The bundled catalogue supplies prices and stock. The app calculates totals in integer paise and validates quantities, fees and cart revisions before confirmation.
- The assistant separates photo candidates, pantry exclusions, an editable proposal and the actual cart. Conversation context stays in memory. Photo detection has a separate response schema and cannot submit basket changes.
- Cloudflare Workers serves the app and handles `/api/ai`. Public requests are gated before provider access. The local provider path uses Worker-only credentials and a SQLite Durable Object for quota enforcement.

## Local development

Use a current Node.js LTS and npm. From the repository root, run

```sh
npm ci
npx playwright install chromium
npm run dev
```

For a production build and automated checks, run

```sh
npm run build
npm test
npm run test:e2e
```

Vite preview serves static files. To exercise the disabled Worker locally after building, run

```sh
npm run worker:dev -- --local --ip 127.0.0.1 --env-file .dev.vars.example --var LIVE_AI_ENABLED:false
```

Keep credentials out of frontend variables, source control and release assets. Manual shopping and the automated suite require no Gemini key.

## Verification and limits

Sprint 4 passed the local production build, 131 Vitest tests, 38 Chromium tests and one local Worker preview test. The final suite used zero retries. Eight additional runs of previously intermittent mocked scenarios passed. Wrangler dry-run and exact local credential exclusion checks passed. No genuine provider requests or deployment occurred.

Checks covered manual checkout, Catalogue Match, mocked multimodal continuity, permission recovery, saved orders and reloads. Chromium checks sampled seven widths from 320 to 1440 px, keyboard navigation, 44px targets, reduced motion, 200% text and AA contrast. These results do not establish full WCAG conformance, physical-device behavior, screen-reader compatibility or live recognition quality.

See [PROGRESS.md](PROGRESS.md) for the decision log, release checks and outstanding limitations.
