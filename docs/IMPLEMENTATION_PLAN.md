# QuickAI — Implementation Plan (42–66 hrs)
Date: 2026-12-25 | Proposed Host: **Cloudflare**

- [~] **A. Repo, Backup & Feasibility (4–6 hrs):** Setup completed (baseline tag, docs reconciled, test tooling, Wrangler local config, baseline build/tests/screenshots). **Feasibility gate remains PENDING** until genuine AI spike and zero-cost billing/Durable Objects free-tier controls are verified. *(Gate: do not proceed past A until resolved. Rollback: revert to baseline tag.)*
- [x] **B. Design Foundations (4–6 hrs):** Depends on A. B–D committed together at `fb5d49f` while A feasibility remained pending. Purge legacy tokens, lock `DESIGN_SYSTEM.md` tokens (`#2563EB` focus ring), base components, responsive shell.
- [x] **C. Core Shopping (4–6 hrs):** Depends on B. Splash, onboarding, home, categories, search, PDP, toolbar/back-button fixes.
- [x] **D. Commerce Engine (3–4 hrs):** Depends on C. Zustand + IndexedDB `v1` store, cart, wishlist, addresses, immutable order snapshots.
- [ ] **E. Unified AI (10–16 hrs total E–G):** Depends on A & D. Orchestrator, strict schema validator, app-enforced confirmation.
- [ ] **F. Voice, Camera & 3 Modes:** Depends on E. Live AI, Sample Input, Offline Demo, permission/timeout recovery.
- [ ] **G. Smart Shopping:** Depends on E & F. Budget carts, recipe bundles, alternatives, review UI.
- [ ] **H. Checkout & Simulated Tracking (2–3 hrs):** Depends on D. Linear checkout, demo payment, paper receipt, **simulated** tracking label.
- [ ] **I. QA & Usability Research (6–10 hrs):** Depends on C–H. Vitest, Playwright, a11y checks, 5-participant testing.
- [ ] **J. Deployment & Portfolio (3–5 hrs):** Depends on I. Clean Cloudflare live URL, `README.md`, case study with before/after evidence.
- **Contingency Buffer:** 6–10 hrs.

**Rollback rule:** Each batch lives in an isolated Git commit; revert the batch commit cleanly if verification fails.

## Batch gates and evidence
A: verify actual repo, baseline tag/build, provider cost and secure proxy, real voice/image/context spike, fallback; stop if blocked and seek owner decision (feasibility gate pending until genuine AI and zero-cost controls are verified). B: audit legacy UI tokens, verify contrast and component states; remove misleading copy claims per assigned batch. C: verify navigation and discovery. D: verify persistence, preserve product IDs, migrate numeric demo stock and integer paise money, and verify order snapshots. E: reject invalid schema (add/remove/replace operations) and unconfirmed changes. F: verify real inputs, sample inputs through genuine AI only (disabled until billing protection verified) and labeled offline demo fixtures exclusively. G: demonstrate signature multimodal budget task. H: verify final review precedes receipt and simulated tracking. I: record actual tests and participant results. J: deploy only verified features, document limitations and personal contribution. Research and screenshots throughout, not just I/J. Preserve baseline and user changes; rollback only own batch with approval if destructive. Estimates are planning ranges, not commitments. No feature expansion without owner approval.
