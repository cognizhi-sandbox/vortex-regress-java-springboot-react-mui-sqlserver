---
artifact: release-notes
spec: 1
status: complete
author_role: planning
sprint: CGNZ92-S-0003
capability brief: CGNZ92-I-0003
branch: vortex/sprint/cgnz92-s-0003-13ce6850
upstream: [artifacts/CGNZ92-S-0003/qa-test-report.md]
---

# Release notes — CGNZ92-S-0003

## Added

- Record a time entry page at `/record`, reached from the left navigation and the landing page card: Date, Hours, Note and Save, with inline messages and a success or save-failed confirmation.
- Rules checked in the page and again by the server: hours above 0 up to 24, no future date, note up to 500 characters. Several entries per date are allowed.
- Notes are stored tidied: outer spaces removed and runs of spaces collapsed.
- Each saved entry is sent to the Notification service. If it is down or slow the entry stays saved and the person still sees success.
- A saved-entries count at `/actuator/prometheus` and one log line per save holding the user id only.

## Upgrade notes

- The database gains a `time_entry` table and the trigger `time_entry_tidy_note` (`db/schema.sql`, `db/objects.sql`).
- New setting `app.integration.notification.url`; the address of the Notification service is read from `VORTEX_INTERFACE_URL_NOTIFICATION_V1` first.

## Not included

- Listing, charting and locking entries (Review entries, CGNZ92-I-0004). `GET /api/time-entries` does not exist yet.

## Verification

PASS, see `artifacts/CGNZ92-S-0003/qa-test-report.md`.

## Compliance / Control Evidence

| Control / policy | Evidence produced | Location | Status | Exception |
| --- | --- | --- | --- | --- |
| Release verified | Integration QA report | `artifacts/CGNZ92-S-0003/qa-test-report.md` | Satisfied | — |
