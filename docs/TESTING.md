# QuickAI — Testing & Research Methodology
## 1. Automated Testing
- **Vitest (Unit/Integration):** Cart math, immutable order-price snapshots, IndexedDB migration, AI JSON schema validator (reject 100% of invalid IDs, unknown intents, malformed JSON, and unconfirmed cart mutations).
- **Playwright (E2E & Visual):** Manual shopping flow, AI confirmation gate, 3 distinct AI modes (Live mock / Sample / Offline), simulated tracking label, zero horizontal overflow at `320, 360, 375, 393, 430, 768, 1024, 1280, 1440px`, and `#2563EB` focus ring visibility.

## 2. Manual & Accessibility Checks
- WCAG AA contrast across `#EDE5D6`, `#F8F7F2`, and semantic colors; keyboard navigation; `prefers-reduced-motion`; mobile real-device check.

## 3. Research Methodology (Min. 5 Participants)
- Alternate task order between manual and AI-assisted flows.
- Log actual completion rate, elapsed time, interaction count, satisfaction, and failures transparently (targets in `PRD.md` are hypotheses until measured).

## Release gates and scenarios
Test real voice and image recognition separately from mocked E2E; record browser, provider, latency and failures. Test permission denial, unsupported browser, invalid image, quota, timeout, offline, stale proposal, duplicate confirmation, refresh, storage failure, changed prices, keyboard focus and reduced motion. Test milk search, breakfast under ₹300, voice correction, photo match, unavailable replacement, voice→camera→text context, checkout and denied camera. Compare equivalent manual/AI tasks with counterbalanced order; report raw counts, median time, interactions and satisfaction, including failures. Five participants minimum, directional evidence only. WCAG 2.2 AA target; automated checks alone do not establish compliance. Verify 200% zoom and 320px reflow. Capture baseline before changes and test prototypes during development. No critical known accessibility or commerce defects at release.
