---
ticket: CGNZ101-T-0014
---
# Fix note

**Root cause.** Sprint QA's mutation run scored review-entries at 60%, below the floor. The page's text alternative, grid cells, empty and error states, the Admin lock dialog and the API helpers were only loosely asserted, so most planted bugs survived. The weak spots were `ReviewEntriesPage.tsx`, `reviewEntries.ts`, `routes.tsx`, `AreaIcon.tsx`, `ReviewEntriesLoading.tsx`, `HolidaysClient.java` and `ExpiringCache.java`.

**Fix.** Tests only; no production code changed, the mutation config is untouched, and no locked acceptance test was edited. New assertions cover:
- the chart's exact text alternative (summed days, holidays, no-hours case, range, everyone variant);
- holiday marks inside and outside the range;
- grid cells, initials, "No note", wide and narrow date formats, headings and subtitles;
- loading, empty and error states, and retry behaviour;
- the Admin switch and lock dialog (Cancel, confirmation, dismiss, refusal);
- every `reviewEntries.ts` call and date helper;
- the route table, `ReviewEntriesLoading`, and the remaining `AreaIcon` names;
- `HolidaysClient` (counter, request id, backoff, unreadable or dateless answers) and `ExpiringCache`.

**Measured.** Stryker on the five frontend files went from the sprint's figure to 78.5% (ReviewEntriesPage 71.3%, reviewEntries.ts 94.6%, routes.tsx 80.8%, AreaIcon 95.2%, ReviewEntriesLoading 100%). I did not run PIT on the backend, so the backend gain is unmeasured.

**Files.** `frontend/src/pages/ReviewEntriesPage.test.tsx`, `frontend/src/pages/ReviewEntriesLoading.test.tsx` (new), `frontend/src/lib/reviewEntries.test.ts`, `frontend/src/routes.test.tsx`, `frontend/src/components/AreaIcon.test.tsx`, `backend/src/test/java/com/example/app/holidays/HolidaysClientTest.java`, `backend/src/test/java/com/example/app/config/ExpiringCacheTest.java`.

CODE-REVIEW: self-review — a sub-agent was not used; the diff is tests only and was read in full. Fixed: four oxlint unsafe-assertion warnings in the new page tests. Rejected: none. Noted: the backoff test bounds the wait at 600 to 1500 ms (200 and 400 ms plus up to 200 ms of jitter), which leaves room for a slow runner.
