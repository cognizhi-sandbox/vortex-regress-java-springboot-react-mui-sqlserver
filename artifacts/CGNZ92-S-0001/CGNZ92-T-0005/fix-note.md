---
artifact: fix-note
spec: 1
status: complete
author_role: validation
sprint: CGNZ92-S-0001
ticket: CGNZ92-T-0005
capability brief: CGNZ92-I-0001
branch: vortex/fix/CGNZ92-T-0005-qa-mutation-round-the-tests-of-site-shel-df04b7ba
downstream: [artifacts/CGNZ92-S-0001/CGNZ92-T-0005/tdd-test-result.md]
---

# Fix note — CGNZ92-T-0005

**Root cause:** the site-shell tests checked that elements exist, not what they show or do. The drawer, the breadcrumb, the current-page marking, the footer's sign-in line, each icon's drawing, the error frame's request id and Go to Home link, the loading skeleton and the landing page's copy had no assertions, so Stryker's changes to them went unnoticed (56% score, floor 60%).

**Fix:** tests only, no production code and no change to the Stryker configuration or the locked acceptance suite.

**Files touched (all under `frontend/src/`):**
- `components/AppShell.test.tsx`: current-page marking and Home at `/` only, grouped navigation, breadcrumb per route, unknown route, drawer open, close, link, Escape, footer sign-in line, Sign in and Sign out conditions.
- `components/icons.test.tsx` (new): every icon's paths and stroke attributes, and the exported set.
- `components/frames.test.tsx`: error frame defaults, custom copy, request id, Go to Home; empty frame; loading frame; page header without description or action.
- `pages/HomePage.test.tsx`: heading, description, main action, area copy, numbered rules.
- `pages/PlaceholderPages.test.tsx`: Record and Review copy and the Review action.

**Not covered:** `App.tsx` and `theme.ts` stay at "no test reaches it": `theme.ts` imports `../../design/tokens.mui.json`, which is outside Stryker's sandbox of `frontend/`, so any test importing it fails the dry run. I wrote tests for them, saw the dry run fail, and removed them rather than touch the Stryker configuration.

CODE-REVIEW: self-review — no sub-agent was run for this tests-only diff; I re-read the diff: no production code changed, no Stryker or acceptance-suite change, tests use public roles and labels; no findings to fix, none rejected.
