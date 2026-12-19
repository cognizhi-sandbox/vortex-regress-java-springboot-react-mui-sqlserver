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
