# QuickAI — Design System (Authoritative Source)
Visual Identity: **Japandi** | Layout: **Selective Bento** | Typography: **Manrope + Inter**

## 1. Color Tokens
### Brand
- `--color-emerald`: `#087A53`
- `--color-deep-forest`: `#123D2D`
- `--color-fresh-mint`: `#E4F3EB`
- `--color-ai-indigo`: `#6350C4`
- `--color-ai-lavender`: `#F0EBF9`
- `--color-amber`: `#F2B544`

### Neutral
- `--color-warm-oat`: `#EDE5D6`
- `--color-warm-ivory`: `#F8F7F2`
- `--color-white`: `#FFFFFF`
- `--color-text-primary`: `#18201C`
- `--color-text-secondary`: `#626B65`
- `--color-border`: `#DDE3DE`

### Semantic & Interaction
- `--color-success`: `#16803D` | `--color-error`: `#C62828` | `--color-warning`: `#B45309` | `--color-info`: `#2563EB`
- `--color-disabled`: `#E8EBE8`
- **Focus Ring:** `2px solid #2563EB` with `2px` visible offset (`outline-offset: 2px`) on all interactive controls.
- **Add to Cart:** Default `#087A53` | Hover `#066747` | Pressed `#05583D` | Disabled `#E8EBE8`
- **Ask QuickAI:** Default `#6350C4` | Hover `#5542B2` | Pressed `#49389C`

## 2. Paper Texture & Material Rules
- Subtle warm oat grain (`4–6%` opacity start; verify contrast on mobile): product cards, promo cards, bag illustration, order receipt.
- **No texture:** buttons, input fields, payment controls, product photos.
- **AI processing:** subtle Aurora effect only during active processing; clean `#F0EBF9` lavender chat surface.

## 3. Typography
- Headings: **Manrope** | Functional UI: **Inter** | **Receipts only:** **JetBrains Mono** | Numerals: `tabular-nums` (prices, quantities, totals, timers). (`League Gothic` to be removed during assigned UI batches; do not introduce it in new UI.)
- Scale: Display `40/48 (800)`, H1 `30/38 (700)`, H2 `24/32 (700)`, H3 `20/28 (600)`, Title `18/24 (600)`, Body `16/24 (400)`, Body Small `14/20 (400)`, Caption `12/16 (500)`, Button `16/24 (600)`, Price `18/24 (700)`.

## 4. Spacing, Radii, Iconography & Motion
- **Spacing scale:** 4px base (`4, 8, 12, 16, 20, 24, 32, 40, 48px`).
- **Radii:** Cards `16px`, buttons/inputs `12px`, chips/pills `9999px`.
- **Tap targets:** Minimum `44×44px` on mobile.
- **Iconography:** Consistent single stroke-weight outline icon set; no mixed emoji/icon chrome.
- **Motion:** Subtle transitions (`150–250ms` ease-out); honor `prefers-reduced-motion`.

## 5. Responsive Layout
- **Mobile (`320–599px`):** 2 columns, bottom nav, full-screen AI & cart.
- **Tablet (`600–1023px`):** 3 columns, bottom or rail nav, full-screen AI & cart.
- **Desktop (`1024px+`):** 4–5 columns, sidebar nav, expandable AI side panel, cart page/panel. No phone frame.

## Component specifications
375×812 reference only; 16px mobile margins, four-column layout grid with 12px gutters, two-column product grid with 12px gap where space permits. At narrow widths reduce columns if needed. Spacing additionally includes 64, 80, 96px; 8px rhythm with 4px subdivisions. Small radius 8px, sheet radius 24px. Buttons and inputs 48px high; compact buttons 40px visual with 44px hit area; horizontal padding 16px. Lucide icons 24px, stroke 2; product cards square photo, 12px padding, name 14/600, price per typography scale. Support default, added, unavailable, loading, discounted, focused and disabled states. Selected navigation uses brand color plus label/shape; AI uses indigo plus label. Amber offers use dark text. Use stronger control boundaries where light borders fail contrast. Focus ring must remain visible and unclipped. Motion: button 100ms, quantity 150ms, tabs/toasts/add feedback 200ms, sheets 250ms; reduced motion overrides. No fixed device frame. Respect safe areas, zoom, keyboard focus, modal focus return and accessible names. Use natural shadows, no heavy glow; texture optional if readability suffers. Logo direction Q + shopping bag, not generic orb; final asset pending. Centralize state tokens in CSS, not Markdown imports.
