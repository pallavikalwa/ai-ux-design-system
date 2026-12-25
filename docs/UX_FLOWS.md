# QuickAI — Screen Inventory & UX Flows
Reference: `docs/DESIGN_SYSTEM.md` for tokens, spacing, and breakpoints.

## 1. Screen Inventory & Layout Rules
| Screen | Layout |
|---|---|
| Splash & Onboarding | Q + shopping bag brand direction, clean sign-in / guest entry |
| Home | Selective Bento sections |
| Categories | Structured modular grid |
| Product Results | Consistent product grid |
| Product Details | Editorial layout |
| AI Assistant | Conversational layout (`#F0EBF9`) |
| Smart Cart | Structured list |
| Checkout | Linear task-focused layout |
| Receipt | Paper-inspired layout |
| Order Tracking | **Simulated** tracking timeline (explicitly labeled) |
| Profile & Addresses | Simple grouped lists |

## 2. Core User Flows
1. **Manual Shopping:** Home → Category/Search → PDP → Add to Cart → Checkout → Receipt → Simulated Tracking.
2. **Multimodal AI Flow:** Voice / Camera / Text → Editable transcript or image preview → AI suggestion card → **User Confirmation** → Validated Cart update.
3. **Three Distinct AI Modes:**
   - **Live AI Mode:** Real microphone / camera / text sent through secure proxy.
   - **Sample Input Mode:** Preloaded prompts & sample photos processed by real AI (no media permissions needed).
   - **Offline Demo Mode:** Deterministic local catalog demo clearly labeled when offline or quota-exhausted.
4. **Empty & Error States:** Empty cart/wishlist CTAs, zero-result search alternatives, denied mic/camera recovery, out-of-stock replacement prompts.

## Detailed view inventory (reconcile existing routes before adding)
Onboarding: splash, login/guest, phone, demo OTP, location permission/manual address, notifications permission. Discovery: home, categories, search, results, filters/sort, wishlist. Product: details, alternatives, comparison. AI: unified assistant, voice capture/edit, image capture/upload/preview, clarification, recommendation review, failure recovery. Commerce: cart, address, delivery choice, payment demo, final review. Orders: confirmation/receipt, simulated tracking, feedback. Profile: orders, addresses, payment preferences (demo), settings, preferences. Views may be sheets or states, not mandatory separate routes. Home includes offers, trending, AI recommendations, buy again and recently viewed where data exists. Main tabs Home/Categories/AI/Cart/Profile; secondary views back, modal close; preserve unsaved input. Confirm final order before receipt; never show packed or placed prematurely. Show fees and changes before confirmation. Empty, loading, denied, offline and retry states required.
