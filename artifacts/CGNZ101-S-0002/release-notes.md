---
artifact: release-notes
spec: 1
status: complete
author_role: planning
sprint: CGNZ101-S-0002
capability brief: CGNZ101-I-0002
branch: vortex/sprint/cgnz101-s-0002-5aafbd48
upstream: [artifacts/CGNZ101-S-0002/qa-test-report.md]
---

# Release notes — CGNZ101-S-0002

## Added

- Signed-in Readers and Admins can record a time entry with a date, hours and an optional note (CGNZ101-T-0007).
- Problems show under the field they concern; hours must be above 0 and at most 24, the date cannot be in the future, and the note holds up to 500 characters.
- Spaces in the note are tidied on every save.
- Saving into a week an Admin has locked is refused with a message that the week is locked.
- After a save the person returns to the Entries page.
- The Notification service is told about each save; if it is down, the entry is still saved.
- Operations: health signals, a saved-entries counter at the Prometheus endpoint and one log line per save.

## Not included

- Viewing entries, the table and chart, and the Admin screen for locking weeks belong to Review entries (CGNZ101-I-0003). The Entries page still shows "Nothing here yet".

## Verification

Integration QA verdict: proceed. See `artifacts/CGNZ101-S-0002/qa-test-report.md`.

## Compliance / Control Evidence

| Control | Evidence | Location | Status | Exception |
| --- | --- | --- | --- | --- |
| Release contents recorded | this file | `artifacts/CGNZ101-S-0002/release-notes.md` | Satisfied | — |
| Release verified before land | QA verdict proceed | `artifacts/CGNZ101-S-0002/qa-test-report.md` | Satisfied | — |
