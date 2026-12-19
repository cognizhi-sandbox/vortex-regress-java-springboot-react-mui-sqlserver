---
artifact: sprint-summary
spec: 1
status: complete
author_role: planning
sprint: CGNZ92-S-0004
capability brief: CGNZ92-I-0004
branch: vortex/sprint/cgnz92-s-0004-44982ec9
upstream: [artifacts/CGNZ92-S-0004/SPRINT-PLAN.md, artifacts/CGNZ92-S-0004/qa-test-report.md]
---

# Sprint summary — CGNZ92-S-0004

## Tickets

| Ticket | Type | Title | Outcome |
| --- | --- | --- | --- |
| CGNZ92-T-0016 | FEATURE | Review entries | DONE, merged into the sprint branch (`CGNZ92-T-0016/summary.md`) |
| CGNZ92-T-0017 | TASK | Integration QA | DONE, verdict PASS (`qa-test-report.md`) |
| CGNZ92-T-0018 | TASK | Sprint close bundle | DONE with this file and `release-notes.md` |

## What shipped

Sprint goal "CGNZ92-I-0004: Review entries" is met. The Review entries page shows the signed-in person's entries newest first in a sortable, paged table, and a chart of total hours per day taken from the `daily_totals` database view. Public holidays for the person's country (`country` claim, else `app.default-country`) are marked on the chart; if the Holidays service fails, hours still show with a short notice. An Admin can switch the table to everyone's entries and lock a Monday-to-Sunday week. A locked week refuses new entries (409) and any insert or update at the database (trigger `time_entry_locked_week`). Locking twice does nothing and raises no error. A Reader is refused on the server for both Admin actions and is not offered the controls.

## Divergence from plan

- The mockups' "Locked week" row marker, the "Open" status chip in the lock dialog and person names in the table are not built: the API reports none of that data.
- Chart and grid use MUI X defaults where the mockup drew its own.
- Validation fixed one design difference in place (DESIGN-1, the Lock a week dialog structure), see `integration-defects-resolution.md`.

## Verification

PASS. All 15 scenarios hold; `verify-full` passed including 5 Playwright tests (`qa-test-report.md`, `integration-test-result.md`). The locked acceptance suite gave warnings only (W1 to W8 in the report), none pointing to missing behaviour of this sprint.

## Defects Raised

None.

## Known Issues

None open as defects. Warnings to triage at release UAT: the acceptance profile does not point the Holidays and Notification clients at their stand-ins (W1); C-0017 assumes a default country other than NL (W3); C-0036 expects the note in the Notification payload (W4); C-0018 and C-0023 locators clash with approved copy and MUI's sort button (W5, W6); C-0034 and C-0038 not investigated (W2, W7); port collision (W8).

## Retrospective

- Went well: the view, procedure and trigger kept the totals and the lock rule in the database, so the chart, the API and any report agree. Red tests per case made the 15 scenarios easy to trace.
- Could improve: the acceptance profile needs the stand-in URLs for the outside services and a default country, so locked specs do not fail on setup. The API should report whether a week is locked so the design's marker and chip can be built. Acceptance specs with broad locators need review.

## Compliance / Control Evidence

| Control / policy | Evidence produced | Location | Status | Exception |
| --- | --- | --- | --- | --- |
| Change verified before close | Integration QA report | `artifacts/CGNZ92-S-0004/qa-test-report.md` | Satisfied | Acceptance warnings W1 to W8 go to UAT |
| Server-side permission (ACC-002) | Admin-only endpoints refuse a Reader with 403 | `ReviewEntriesTest` | Satisfied | — |
| Audit of changes (ACC-003) | Lock writes a log line (who, which Monday) and counts `weeks_locked` | `CGNZ92-T-0016/summary.md` | Satisfied | — |
| List paging (API-104) | Page size at most 100 | `EntryListController` | Satisfied | — |
| Outside call limits (API-106, AVL-002) | Timeout, three tries, backoff with jitter in `HolidayClient` | `CGNZ92-T-0016/summary.md` | Satisfied | — |
