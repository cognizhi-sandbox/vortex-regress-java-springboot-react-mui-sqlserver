## Components

- Backend (`com.example.app.timeentry`): `TimeEntry` entity, `TimeEntryRepository`, `TimeEntryController` (`POST /api/time-entries`, authority Admin or Reader), request and response records. No update or delete endpoint exists.
- Notification client: `NotificationClient` using `RestClient`, address from `VORTEX_INTERFACE_URL_NOTIFICATION_V1`, with connect and read timeouts. It is called after the save commits. A failure or timeout is logged and swallowed.
- Frontend: a record page under `RequireSignIn`, React Hook Form with a Zod schema, calls through `apiFetch()`, TanStack Query mutation.

## Data

Table `time_entry`: id, user_id, entry_date, hours (decimal(4,2)), note (varchar(500)), created_at. The user id comes from the token, never from the request body. An index on (user_id, entry_date), not unique. A SQL Server trigger in `db/objects.sql` trims the note and collapses runs of spaces, so every save path stores it the same way. Schema changes go through `regenerate-schema`.

## Validation

Bean Validation on the request record: hours > 0 and <= 24, date not in the future, note at most 500 characters. The Zod schema applies the same hours and date rules in the browser. Errors answer as problem details.

## Observability

A Micrometer counter `time_entries_saved` at `/actuator/prometheus`. One INFO log line per save with the user id only. The save path has no remote call before commit, which keeps it within one second.


## Planning notes

Findings: `RecordPage.tsx` is a placeholder on the route `/record`; `integration/ExampleServiceClient` is the client pattern to copy; `CurrentUser.subject()` gives the user id; `db/objects.sql` holds the template's view, procedure and trigger examples; CI already runs on pull requests to `vortex/**`, so no CI phase is planned.

Phases: (1) backend data and trigger, (2) endpoint, Notification client, metric and log, (3) form, (4) tests in each layer. Test-harness: JUnit with `@SpringBootTest` on the throwaway database for entity and trigger, `@WebMvcTest` with `TestIssuer` for the endpoint, WireMock for Notification, Vitest for the form, one Playwright spec. One FEATURE carries backend and frontend because the capability brief fixes one ticket; the endpoint contract in PLAN.md is what the form is built against.

## Spec discrepancies

- S1: the locked acceptance specs for C-0022, C-0025, C-0026, C-0029, C-0030, C-0031 and C-0032 read entries back through `GET /api/time-entries?size=100`, and C-0023 opens a review grid. This change specifies only `POST /api/time-entries`; listing belongs to cgnz92-i-0004-review-entries (task 2.1). Those cases are deferred to I-0004; this ticket proves the same rules in JUnit.
- S2: the acceptance specs expect the save response to carry an `id`, and C-0025 sends tabs; the plan returns `id` and the trigger collapses all runs of whitespace the spec uses.
