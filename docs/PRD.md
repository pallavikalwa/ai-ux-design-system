# QuickAI — Product Requirements Document
Owner: Kalwa Pallavi | Date: 2026-12-25 | Status: Scope Frozen

## 1. Vision
QuickAI — *Tactile Intelligent Commerce*. An accessible, multimodal quick-commerce grocery app combining Voice, Camera, and Text shopping with deterministic commerce validation.

## 2. Target Personas
- **Busy Urban Shopper:** Wants fast repeat baskets and budget-capped breakfast/meal carts without endless scrolling.
- **First-Time / Older Shopper:** Needs high-contrast legibility, clear labels, forgiving Undo/confirmation states, and zero jargon.
- **Portfolio Reviewer / Recruiter:** Opens the live link on desktop or mobile; needs instant access via Sample Input or Offline Demo without granting mic/camera permissions.

## 3. Core Pain Points & Competitor Opportunities
- Standard quick-commerce apps overwhelm users with dense promos and fragile search.
- QuickAI differentiates through **calm Japandi hierarchy**, **unified multimodal context** (voice → camera → text), and **transparent AI guardrails**.

## 4. Feature Priorities
- **P0 (MVP):** Core shopping, Zustand + IndexedDB persistence, immutable order snapshots, unified AI orchestrator with app-enforced confirmation, 3 distinct AI modes (Live / Sample / Offline), simulated order tracking, responsive desktop/tablet/mobile.
- **P0 signature flows:** Budget carts, recipe bundling, smart out-of-stock alternatives.
- **P1:** Buy again, recently viewed, personalization, price-change alerts, scheduling, profile and order history.
- **Out of Scope:** Real payment charges, real courier dispatch, unlimited paid public AI APIs.

## 5. Pre-Launch Research Targets (Hypotheses Only)
- Task completion: ≥90% | Time reduction vs. manual: 30% | Interactions: -25% | Satisfaction: ≥4/5 (min. 5 participants).
- Hard gates: `0` invalid AI product IDs accepted, `0` unauthorized cart mutations, `0` critical accessibility issues.

## Research evidence and scope clarification
Earlier discovery personas: Navya (19, student: price mismatch), Nowfa (22, student: stock availability), Farah Fatima (43, businesswoman: price changes), Afrah (24, HR recruiter: delivery uncertainty). Treat these as prior research notes; verify interview evidence before presenting as findings. Recruiter is a demo audience, not a primary shopper persona.
Competitor observations from earlier discovery: Instamart variant search, offers and voice; Blinkit alternatives, related products and tracking; Zepto repeat purchases, scheduling and payment convenience. Revalidate before claiming current competitor capabilities.
Budget carts, recipe bundles and alternatives are P0 signature AI flows (listed above). P1 scope covers buy again, recently viewed, personalization, price-change alerts, scheduling, profile and order history. Use demo catalogue prices and inventory, demo OTP and payments, no real fulfillment. Preserve manual shopping without AI. Price lock, `"10 minutes"`, `"Live map"`, `"98% match"`, unconditional `"₹40 smart savings"`, and ETA confidence claims must not imply real guarantees; misleading claims will be removed in their assigned implementation batches. Record design decisions and personal contribution throughout.
