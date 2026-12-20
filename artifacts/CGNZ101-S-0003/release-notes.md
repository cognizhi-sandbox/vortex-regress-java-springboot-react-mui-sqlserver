---
artifact: release-notes
spec: 1
status: complete
author_role: planning
sprint: CGNZ101-S-0003
capability brief: CGNZ101-I-0003
branch: vortex/sprint/cgnz101-s-0003-63ece869
upstream: [artifacts/CGNZ101-S-0003/qa-test-report.md]
---

# Release notes — CGNZ101-S-0003

## Added

- A Review entries page, opened from the left rail and the landing card. It lists your own entries, newest first, and you can sort by any column. (CGNZ101-T-0012)
- A chart of total hours per day; two entries on one date show as one day. (CGNZ101-T-0012)
- Public holidays in your country are marked on the chart. If your sign-in has no country, the default country is used. If holidays can't be fetched, the chart still shows the totals without marks. (CGNZ101-T-0012)
- Admins get an Everyone's entries switch: the table shows every user's entries with an Owner column and the chart adds up all users. Readers don't see it and the server refuses them. (CGNZ101-T-0012)
- Admins can lock a Monday-to-Sunday week. Nobody can then add or change an entry dated in that week, and the Record entry form says why. A lock is final; there is no unlock. (CGNZ101-T-0012)

## Upgrade notes

- New database objects: view `daily_totals`, procedure `lock_week` and table `owner_name` (`db/schema.sql`, `db/objects.sql`).
- New settings `app.integration.holidays.*` for the Holidays service and the default country.

## Not included

- Caching of holiday answers.
- Any way to unlock a week (by design).

## Verification

Verified at integration QA — see `artifacts/CGNZ101-S-0003/qa-test-report.md` (pass).

## Compliance / Control Evidence

| Control | Evidence | Location | Status | Exception |
| --- | --- | --- | --- | --- |
| Release contents recorded | this file | `artifacts/CGNZ101-S-0003/release-notes.md` | Satisfied | — |
| Release verified before land | QA pass verdict | `artifacts/CGNZ101-S-0003/qa-test-report.md` | Satisfied | — |
