# PLAN — CGNZ101-T-0007 Record a time entry

Change: `cgnz101-i-0002-record-a-time-entry`. Read its `design.md` first; steps cite its sections.

## Objective
Deliver the whole change in tasks.md order: data model, backend, frontend. One agent, one run; backend steps land and pass before the frontend step.

## Steps
1. Data model (design.md "Data"): `TimeEntry` entity + repository in `com.example.app.time`; `week_lock` and `audit_record` tables; triggers in `db/objects.sql` (note tidy, locked-week THROW, audit, actor from `SESSION_CONTEXT`); run `regenerate-schema` and commit `db/schema.sql`. Tests: `DatabaseObjectsTest`-style `@SpringBootTest` (throwaway profile, `TestDatabase`).
2. Backend (design.md "Components", "Security", "Observability"): `TimeEntryController` (`POST /api/time-entries`, `PUT /api/time-entries/{id}`), service, request/response records with Bean Validation, `@PreAuthorize`, idempotency, audit, 16 KB body limit, request-id filter, problem-details mapping of the trigger error; `NotificationClient` (`RestClient`, one place for timeouts and error mapping, called after commit); counter `time_entries_saved`; one log line per save; graceful shutdown; Hikari and query timeouts. Tests: JUnit, `@WebMvcTest` slices, `AdminSignInTest` and `ReaderSignInTest` with `TestIssuer`, WireMock for the Notification client.
3. Frontend: `TimeEntryForm` page at `/record-time-entry` replacing `PlaceholderPage` in `frontend/src/routes.tsx`, in `RequireSignIn`; React Hook Form + Zod, MUI, TanStack Query mutation through `apiFetch()` with a per-submission `Idempotency-Key`; success navigates to `/review-entries`; locked-week refusal shown on the form. Vitest tests; a Playwright spec in `e2e/` for the journey.

## Fixed interface contracts
- `POST /api/time-entries`: header `Idempotency-Key` (1-64 chars); body `{date: yyyy-MM-dd, hours: number, note?: string}`; 201 `{id, date, hours, note}`; errors are RFC 9457 problem details with `requestId`; locked week answers 422 with a message saying the week is locked; no token 401; other roles 403.
- `PUT /api/time-entries/{id}`: same body, owner only (others 403), same errors.
- The owner is always the token subject, never a body field.

## File/module ownership
- Backend: `backend/src/main/java/com/example/app/time/**`, `config/SecurityConfig.java` (roles and deny-by-default), `web/` request-id filter, `application*.properties`, `db/schema.sql`, `db/objects.sql`, and their tests.
- Frontend: `frontend/src/pages/TimeEntryForm*`, `frontend/src/routes.tsx`, `frontend/src/lib/` entry API helper, their tests, `e2e/record-time-entry.spec.ts`.
- Locked acceptance tests under `tests/acceptance/` are never edited.

## Design reference
Mockups exported in `artifacts/CGNZ101-S-0002/design/` (see `MANIFEST.md`): all render route `/record-time-entry`; form (MCK-9/10), validation errors (MCK-11/12), week locked (MCK-13/14); viewports 1440 and 390. Render the route beside each mockup to check.

## Definition of Done
AC-1 to AC-23 of this ticket; backend and frontend suites green; `db/schema.sql` regenerated and committed.

## Spec discrepancies
Recorded here; `design.md` and the delta spec are not edited.
- D1: design.md gives the Notification client connect timeout as 3 s (Components) and 2 s (Observability). Build 2 s connect, 5 s read, set once in the client.
- D2: design.md describes audit twice: a `TimeEntryAudit` entity written by the service (Components) and an `audit_record` table written by database triggers (Data). Build the trigger-written `audit_record` (covers every path, includes `week_lock`); do not also add `TimeEntryAudit`.
- D3: `tasks.md` has no line for idempotency, audit, request-id filter, input limits or graceful shutdown, though design.md requires them. They fall under tasks 2.1 and 2.3 and are in this FEATURE's scope.
- D4: the stack plan asks for one ticket per service; the platform brief requires one FEATURE per change, so this ticket holds both services, backend steps first.
- D5: `week_lock` is written only by Review entries (admin lock); here it is read by the trigger and seeded by tests.
