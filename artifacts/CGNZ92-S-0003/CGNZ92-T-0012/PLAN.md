# Plan — CGNZ92-T-0012 Record a time entry

Change: `cgnz92-i-0003-record-a-time-entry`. Read its `design.md` first (Components, Data, Validation, Observability, then Planning notes and Spec discrepancies). Builds: Spring MVC controller, service-free save path, Spring Data JPA entity and repository, Spring Security rule (existing), SQL Server trigger; React route `/record`, MUI screen, TanStack Query mutation, React Hook Form with Zod. Stack: Spring Boot 4.2.0, Hibernate ORM, Spring RestClient, Micrometer, MUI 9.6.0, Zod 4.6.7, JUnit, WireMock, Vitest, Playwright. System design components: Spring Boot, React, SQL Server, Notification (`notification.v1`).

One ticket covers backend and frontend: the brief and tasks.md fix one FEATURE per capability. The backend work comes first in order; the frontend calls the endpoint defined below.

## Objective
A signed-in person saves date, hours and note; rules hold in the browser and on the server; the database tidies the note; each save is counted, logged and sent to Notification without ever failing the save.

## Fixed interface contracts
- `POST /api/time-entries`, authority Admin or Reader (`@PreAuthorize`). Body `{ "entryDate": "YYYY-MM-DD", "hours": number, "note": string }`. User id from the token subject, never the body. 201 with `{ id, userId, entryDate, hours, note, createdAt }` (note as stored). Invalid body: 400 problem details with field errors and `requestId`. No PUT, PATCH or DELETE.
- Table `time_entry` (id, user_id, entry_date, hours decimal(4,2), note varchar(500), created_at), non-unique index (user_id, entry_date).
- Counter `time_entries_saved`; one INFO log line per save with the user id only.
- Outside: `notification.v1` `POST /v1/notifications`, address from `VORTEX_INTERFACE_URL_NOTIFICATION_V1`; fetch the contract with the interface-contract tool and send the body it requires.

## Steps (tasks.md order)
1. **1.1** `timeentry/TimeEntry` entity and `TimeEntryRepository`; run `regenerate-schema` and commit `db/schema.sql` (design: Data).
2. **1.2** Trigger on `time_entry` in `db/objects.sql` (AFTER INSERT, `{schema}`-qualified, `GO`-separated) that trims and collapses runs of spaces; the application stores the raw note. Add a `DatabaseObjectsTest` case inserting by plain SQL. Note: collapse tabs too if the acceptance spec sends them (see its C-0025).
3. **2.1** `timeentry/TimeEntryController`, request/response records, Bean Validation (hours > 0 and <= 24, date not after today, note <= 500); problem details through existing `ProblemDetailsHandlers`.
4. **2.2** `integration/NotificationClient` (copy `ExampleServiceClient`): short connect/read timeouts, call after the save commits, catch everything, log the failure without the note. Setting `app.integration.notification.url` reading `VORTEX_INTERFACE_URL_NOTIFICATION_V1` in `application.properties`.
5. **2.3** Counter and the single INFO log line (`CurrentUser.subject()` only).
6. **3.1** `pages/RecordPage.tsx`: PageHeader, MUI form with Date, Hours, Note labels and Save, Zod schema with the same hours and date rules, inline messages, success confirmation, save-failed state; calls through `apiFetch()` and a TanStack Query mutation; states as the mockups.
7. **4.1** Tests: JUnit (validation boundaries 0/24/25, tomorrow, 500/501, tidy via SQL, several per date, WireMock Notification ok/500/timeout, counter, log capture, no PUT/PATCH/DELETE mapping, save under one second), `@WebMvcTest` with `TestIssuer` tokens; Vitest for the form; Playwright spec for the journey.

## Design reference
Exports in `artifacts/CGNZ92-S-0003/design/` (see `MANIFEST.md`). Route `/record` for all eight; states: empty form (`mockup-record-a-time-entry-empty-form.html`), validation errors (`-validation-errors.html`), saved (`-saved.html`), save failed (`-save-failed.html`); mobile at 390×844 with `-mobile` (`-validation-errors-mo.html`); others 1440×900. Render the route beside each mockup.

## File ownership
`backend/src/main/java/com/example/app/timeentry/**` (new), `backend/src/main/java/com/example/app/integration/NotificationClient.java` (new), `backend/src/main/resources/db/schema.sql`, `db/objects.sql`, `application.properties`, `backend/src/test/java/com/example/app/timeentry/**`, `DatabaseObjectsTest.java`, `frontend/src/pages/RecordPage.tsx` and its test, `frontend/src/lib/timeEntry.ts` (new), `e2e/record-time-entry.spec.ts` (new). Not owned: `tests/acceptance/**` (locked), listing endpoints (CGNZ92-I-0004).

## Definition of Done
AC-1 to AC-15 of the ticket. Linked cases pass. Deferred to CGNZ92-I-0004: cases that read entries back through `GET /api/time-entries` or the review grid (C-0022, C-0023, C-0025, C-0026, C-0029, C-0030, C-0031, C-0032); the feature's own JUnit tests prove those rules at repository and controller level. App builds; backend, frontend and e2e suites green.
