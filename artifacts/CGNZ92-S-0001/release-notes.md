---
artifact: release-notes
spec: 1
status: complete
author_role: planning
sprint: CGNZ92-S-0001
capability brief: CGNZ92-I-0001
branch: vortex/sprint/cgnz92-s-0001-516d22ff
upstream: [artifacts/CGNZ92-S-0001/qa-test-report.md]
---

# Release notes — CGNZ92-S-0001

## Added
- A landing page at the root route says what Time entries is for and links to Record a time entry, Review entries and Account. (CGNZ92-T-0002)
- The same frame on every page: header with breadcrumb and sign in/out, left navigation that highlights the current page and links back to Home, and a footer. On a phone the navigation opens from a menu button. (CGNZ92-T-0002)
- Shared empty, error (with Try again) and loading states for pages to reuse. (CGNZ92-T-0002)
- Record a time entry and Review entries open pages that say the area is coming. (CGNZ92-T-0002)

## Changed
- The template's top bar and "Hello, world" page are replaced by the new shell and landing page. (CGNZ92-T-0002)

## Upgrade notes
None. No migration, configuration or flag changes.

## Not included
- Recording and reviewing time entries: later capabilities.
- No page shows the error or loading state yet; they appear once the features fetch data.

## Verification
Verified at integration QA, PASS: `artifacts/CGNZ92-S-0001/qa-test-report.md`.

## Compliance / Control Evidence
| Control | Evidence | Location | Status | Exception |
| --- | --- | --- | --- | --- |
| Release contents recorded | this file | `artifacts/CGNZ92-S-0001/release-notes.md` | Satisfied | — |
| Release verified before land | QA PASS verdict | `artifacts/CGNZ92-S-0001/qa-test-report.md` | Satisfied | — |
