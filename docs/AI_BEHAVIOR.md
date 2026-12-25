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
  "items": [{ "productId": "milk", "quantity": 1 }],
  "operations": [],
  "clarification": null
}
```

### Cart Mutation Operations Schema (`operations`)
For explicit cart additions, removals, or replacements, emit entries in `operations` (never direct mutations; app always requires explicit user confirmation and revalidates against catalog and current cart revision):

- **`add`:** `{ "op": "add", "productId": "milk", "quantity": 1 }`
- **`remove`:** `{ "op": "remove", "productId": "milk", "quantity": 1 }` (`quantity` positive integer, capped at current cart qty or rejected)
- **`replace`:** `{ "op": "replace", "productId": "lipbalm", "replaceWithProductId": "aloe", "quantity": 1 }`

Reject unknown fields (including any AI-generated `requiresConfirmation`), unknown `op`, unknown `productId` / `replaceWithProductId`, non-positive or non-integer `quantity`, duplicate IDs within the same operation list, or malformed JSON before rendering. Existing catalog product IDs (e.g., `milk`, `bread`, `eggs`) are preserved; numeric `stock` enforcement is deferred to Batch D (use boolean `inStock` until then).

## 3. Context Switching & Session Memory

* **Retain in session:** budget, household size, dietary prefs, pantry items, prior voice/camera turn, latest validated cart state.
* **Never permanently store:** raw photographs or raw audio recordings.
* **Reset:** Visible **New conversation** control clears session context.

## 4. Latency & Failure States

* Targets: `<5s` text, `<10s` image.
* `>5s`: progress message | `>15s`: cancel/continue | `>30s`: timeout + retry.
* Mic denied → Text input | Camera denied → Image upload | Quota exhausted → **Offline Demo Mode**.

## Validation details
Use a strict runtime schema: `intent` enum, bounded `message` string, `items` array of unique known product IDs and positive integer quantities (for read/build suggestions), `operations` array strictly matching `add` / `remove` / `replace` discriminated objects above, `clarification` null or bounded string; reject all unknown fields and malformed responses (including `requiresConfirmation`). Every `add`/`remove`/`replace` requires explicit user confirmation and app-side validation against current catalog and cart revision; invalidate stale proposals. No invented prices, discounts, confidence scores, dietary guarantees or availability. **Live AI is disabled until billing protection is verified.** **Sample Input must send preloaded prompts/photos through genuine AI via the Worker proxy (never fixtures); fixtures belong exclusively to Offline Demo Mode.** Never silently switch modes. Session context is **memory-only**, not durable storage; reset clears pending proposals and ignores late responses. Cancel/timeout aborts requests where possible and ignores late results. Show no-speech, unsupported browser, blurry image, multiple matches and unavailable product states. Budget comparisons disclose fees. Misleading UI claims (`"live prices"`, `"98% match"`, etc.) are removed in their assigned implementation batches. Signature test: voice meal request under budget, camera pantry items, text refinement, review and confirm.
