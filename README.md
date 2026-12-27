# QuickAI

[Open the QuickAI portfolio demo](https://quickai.kalwapallavi2356.workers.dev/) · [Try a product link](https://quickai.kalwapallavi2356.workers.dev/?item=milk)

QuickAI is a grocery shopping prototype. You can browse as a guest, compare products, save favourites, review delivery fees and check out with demo payment. Orders, receipts and tracking are simulated. Use sample details only.

**Live AI is disabled on the public Worker.** Manual shopping works independently. Catalogue Match is an explicitly selected, local text matcher for product names and pack counts. It cannot identify photos or plan a meal.

## Try the demo

1. Choose **Browse as guest**. Search for milk, open Fresh Milk and add a pack to the cart.
2. Review the order. A single ₹34 pack costs ₹59 with ₹25 delivery. Confirm the demo order, open the receipt and reload to find the order in Profile.
3. Open **Ask QuickAI** and enter `2 milk and bread under ₹120`. The disabled assistant offers **Use Catalogue Match** or **Continue Shopping**. Choose Catalogue Match. The ₹138 proposal exceeds the limit. Decrease milk to one pack to reach ₹104, then explicitly confirm to change the bag.

The initial assistant submission reaches the disabled Worker endpoint, which returns HTTP 503 with `AI_DISABLED`. Once selected, Catalogue Match processes text in the browser. Avoid submitting personal data or private photos. Browser speech recognition may use an external service.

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

The K4-C production build passed 130 Vitest tests, 31 Chromium tests and a separate local Wrangler preview test with AI disabled. Checks covered widths from 320 to 1440 px, keyboard focus, reduced motion, checkout, persistence, malformed replies and cancellation. Browser emulation does not establish physical-device compatibility or full WCAG conformance.

K4-B.8 separately exercised three genuine Gemini requests through a local Worker. The initial proposal cost ₹209. The bread photo matched bread and left that proposal unchanged. An editable voice transcript excluded bread. Milk and two packs of eggs cost ₹164 plus ₹25 delivery, and the user confirmation step succeeded at ₹189 under the ₹300 limit. Microphone recognition was not tested. This single local run does not establish production AI availability or recognition accuracy across other inputs.

See [PROGRESS.md](PROGRESS.md) for the decision log, release checks and outstanding limitations.
