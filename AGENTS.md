# QuickAI — Coding Agent Instructions (Root)
Date: 2026-12-25 | Status: Approved Specification

## 1. Instruction Precedence
1. Explicit user instruction in the current prompt
2. `AGENTS.md` (this file)
3. Authoritative domain spec (`docs/DESIGN_SYSTEM.md`, `docs/AI_BEHAVIOR.md`, `docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/SECURITY.md`)
4. `docs/IMPLEMENTATION_PLAN.md`, `docs/TESTING.md`, `docs/CODE_STYLE.md`, `docs/UX_FLOWS.md`, `docs/PRD.md`, `docs/AUDIT.md`

## 2. Mandatory Reading Before Any Batch
Read **all** relevant specifications in `docs/` before editing code. Never assume values from memory.

## 3. Scope Restrictions
- Implement **only** the assigned batch in `docs/IMPLEMENTATION_PLAN.md`.
- Do not modify unrelated files, swap approved libraries (React, Vite, Tailwind, Zustand, IndexedDB, Vitest, Playwright), or change Cloudflare as the proposed deployment target.
- Zero arbitrary hex colors inside UI components; reference `docs/DESIGN_SYSTEM.md`.

## 4. Mandatory Batch Workflow
1. Read all relevant `docs/` specs
2. Inspect existing repository code
3. Implement only the assigned batch
4. Run build + Vitest + Playwright checks
5. Verify responsive UI (`320–1440px`) and accessibility
6. Fix identified issues
7. Update `PROGRESS.md` honestly (mark unverified items as pending/blocked, never "done")
8. Create a clean Git commit

## Verification and safety
Do not edit QuickMerchant or unrelated repositories. Verify repository path and Git status before changes. Never overwrite uncommitted user work. Report exact commands, test counts, manual checks and blockers. If specifications conflict, stop and request clarification. Do not claim live AI from mocked tests. Keep a decision log in PROGRESS.md; create README at deployment. Batch A may establish missing test tooling; report unavailable checks rather than inventing results.
