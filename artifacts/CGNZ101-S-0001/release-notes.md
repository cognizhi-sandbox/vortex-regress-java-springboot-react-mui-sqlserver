---
artifact: release-notes
spec: 1
status: complete
author_role: planning
sprint: CGNZ101-S-0001
capability brief: CGNZ101-I-0001
branch: vortex/sprint/cgnz101-s-0001-9595197e
upstream: [artifacts/CGNZ101-S-0001/qa-test-report.md]
---

# Release notes — CGNZ101-S-0001

## Added
- A landing page for Time entries with a card for Record a time entry and one for Review entries (CGNZ101-T-0002).
- A navigation rail on the left of every page, with the current page highlighted; on narrow screens it opens from a menu button (CGNZ101-T-0002).
- A footer and a common page header on every page (CGNZ101-T-0002).
- Common messages for nothing to show, could not load (with a retry button) and loading (CGNZ101-T-0002).

## Changed
- The template's "Hello, world" page and top bar are replaced by the landing page and the rail. Sign in and Sign out stay in the header (CGNZ101-T-0002).

## Not included
- Recording and reviewing time entries: their links open a "Nothing here yet" page until those features ship (CGNZ101-I-0002, CGNZ101-I-0003).
- End-to-end test of the load-failure screen, until a page loads data.

## Verification
All scenarios passed except the end-to-end load-failure case, which is not testable yet: see `qa-test-report.md`.

## Compliance / Control Evidence
See `sprint-summary.md`.
