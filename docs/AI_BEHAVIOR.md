# QuickAI — AI Behavior & Validation Contract
Authoritative spec for Voice, Camera, Chat, Context, and Guardrails.

## 1. Hard Boundary & Independent Confirmation
- AI interprets intent **only**. The application owns catalog lookup, prices, stock, totals, and cart mutations.
- **Critical rule:** The application **always enforces confirmation** before any AI-proposed cart mutation. It must **never** trust an AI-generated `requiresConfirmation: false` value.

## 2. Allowed Intents & Strict Response Schema
Allowed `intent` values: `search_products`, `build_cart`, `find_alternatives`, `answer_question`, `clarify`.

```json
{
  "intent": "build_cart",
  "message": "Here are your breakfast essentials.",
  "items": [{ "productId": "milk_001", "quantity": 1 }],
  "clarification": null
}

```

Reject or sanitize any malformed JSON, unknown `intent`, invalid `productId`, or quantity exceeding stock before rendering.

## 3. Context Switching & Session Memory

* **Retain in session:** budget, household size, dietary prefs, pantry items, prior voice/camera turn, latest validated cart state.
* **Never permanently store:** raw photographs or raw audio recordings.
* **Reset:** Visible **New conversation** control clears session context.

## 4. Latency & Failure States

* Targets: `<5s` text, `<10s` image.
* `>5s`: progress message | `>15s`: cancel/continue | `>30s`: timeout + retry.
* Mic denied → Text input | Camera denied → Image upload | Quota exhausted → **Offline Demo Mode**.

## Validation details
Use a strict runtime schema: intent enum, bounded message string, items array of unique known product IDs and positive integer quantities, clarification null or bounded string; reject unknown fields and malformed responses. For remove/replace requests, represent explicit proposed operations and validate against current cart; no direct mutation. Revalidate stock, totals and cart revision at confirmation; invalidate stale proposals. No invented prices, discounts, confidence scores, dietary guarantees or availability. Sample Input sends preloaded prompt/photo through the same real proxy and validator; Offline Demo uses labeled fixtures only. Never silently switch modes. Session context is in memory, not durable storage; reset clears pending proposals and ignores late responses. Cancel/timeout aborts requests where possible and ignores late results. Show no-speech, unsupported browser, blurry image, multiple matches and unavailable product states. Budget comparisons disclose fees. Signature test: voice meal request under budget, camera pantry items, text refinement, review and confirm.
