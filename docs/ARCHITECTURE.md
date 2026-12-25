# QuickAI — Technical Architecture
Date: 2026-12-26 | Deployment Target: **Cloudflare Workers direct** (Durable Objects for atomic quotas, pending free-tier verification)

## 1. Approved Technology Stack
- **UI & Build:** React + Vite + Tailwind CSS (design tokens in CSS custom properties)
- **State & Persistence:** **Zustand** (in-memory reactive store) + **IndexedDB** (durable client storage)
- **Testing:** **Vitest** (unit/integration & AI validator tests) + **Playwright** (E2E & responsive checks)
- **Hosting / Edge Proxy:** **Cloudflare Workers direct** (`worker/index.js` + `wrangler.jsonc` preserving SPA static asset routing); **Durable Objects** proposed for atomic daily/per-client quotas (pending free-tier verification)

## 2. Folder Structure
```text
QuickAI/
├── AGENTS.md
├── PROGRESS.md
├── README.md
├── docs/          # 11 master specs
├── public/images/ # Optimized product & bag assets
└── src/
    ├── components/
    ├── features/  # catalog, cart, ai, checkout, orders, profile
    ├── store/     # Zustand stores + IndexedDB adapter
    ├── lib/       # AI validator, pricing engine, formatters
    └── styles/    # tokens.css & Tailwind config

```

## 3. Data Flow

`User Input (Voice / Camera / Text) → AI Mode Router (Live / Sample / Offline) → Edge Proxy (if Live or Sample Input) → Strict JSON Validator → App-Enforced Confirmation UI → Zustand Cart Store → IndexedDB`

## Runtime integration and boundaries
JavaScript, Lucide React, existing React/Vite/Tailwind stack; versions and lockfile verified in Batch A. Proposed runtime provider Gemini multimodal API (model, pricing, regional access and retention unverified). **Live AI remains disabled** until provider billing protection and zero-cost controls are verified. Browser Web Speech API for editable transcripts; MediaDevices getUserMedia for camera; file input for upload. Speech support varies; provide text fallback. HTTPS/localhost secure context required where applicable; stop media tracks after capture or close. **Live AI and Sample Input both require genuine AI via the secure Worker proxy**; **fixtures belong exclusively to Offline Demo Mode**. Keep `worker/index.js` separate from frontend with SPA asset routing preserved. Use shared versioned JSON catalogue on client and server (existing product IDs preserved; numeric demo stock and integer paise migration deferred to Batch D); validate again client-side before confirmation. Session context is memory-only. No production backend or cross-device sync required. OpenCode + DeepSeek are development tools, not runtime AI. Verify Cloudflare Durable Objects/Workers free-tier limits and provider billing controls before enabling Live AI or Sample Input.
