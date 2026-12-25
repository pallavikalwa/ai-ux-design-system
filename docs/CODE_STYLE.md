# QuickAI — Code Style & Standards
- **Naming:** `PascalCase` components/types, `camelCase` functions/variables, `kebab-case` CSS tokens and filenames where appropriate.
- **Styling:** Use Tailwind utilities wired to `docs/DESIGN_SYSTEM.md` CSS variables; zero inline magic hex codes.
- **Numerals:** Apply `tabular-nums` to all prices, quantities, totals, and timers.
- **Reusability & Errors:** Small single-responsibility components; explicit error boundaries and graceful fallbacks on every async/storage call.

## Implementation rules
Preserve existing JavaScript conventions; no framework migration. Separate presentation, state, commerce calculations and provider adapters. Use semantic HTML and CSS custom properties defined in code; Markdown is specification only. Avoid duplicate logic and hardcoded catalogue totals. Keep changes scoped, use existing lockfile and document new dependencies. Add tests for changed behavior.
