# QuickAI — Baseline Audit & Issue Register
Date: 2026-12-25 | Status: Prior audit; verification pending

| ID | Issue | Severity | Evidence / Location | Required Fix | Status |
|---|---|---|---|---|---|
| AUD-01 | Legacy `#10B981` and `#F7F5F2` tokens mixed in components | High | Existing CSS / Tailwind | Migrate all tokens to `DESIGN_SYSTEM.md` | Pending Batch B |
| AUD-02 | Focus ring missing or inconsistent | High | Interactive controls | Enforce `#2563EB` focus ring with visible offset | Pending Batch B |
| AUD-03 | Moving bottom toolbar overlap & inconsistent back buttons | High | Core navigation | Fix layout padding and route back-stack | Pending Batch C |
| AUD-04 | Splash screen (`QUICK/AI` split) & bag asset transparency | Medium | Splash / `public/images/bag.png` | Align typography & verify transparent PNG | Pending Batch C |
| AUD-05 | No desktop/tablet adaptive layout | High | App shell | Implement responsive breakpoints (no phone frame) | Pending Batch B/C |
| AUD-06 | Missing AI response validation & confirmation guardrail | Critical | AI integration | Enforce schema + app-side confirmation | Pending Batch A/E |
| AUD-07 | Three AI modes (Live, Sample, Offline) not separated | High | AI assistant | Implement distinct labeled modes | Pending Batch F |
| AUD-08 | Order prices not snapshotted on checkout | High | Order history | Save immutable price snapshot in IndexedDB | Pending Batch D/H |

## Additional baseline findings to verify in Batch A
Earlier audit reported timer-based voice and camera simulations, keyword-only chat, disconnected context, simulated OTP, nonpersistent cart/wishlist/onboarding, timed tracking, fixed frame, missing tests/lint, hardcoded name, large components, missing reduced motion and focus management, large image assets, missing documentation, unsupported live-price and savings claims. These are prior audit observations, not fresh verified source findings. Record file/line evidence and severity for each. Screenshot clipping and asset paths require runtime confirmation. Preserve baseline screenshots and measure equivalent manual tasks before changes.
