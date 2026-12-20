## Context

New code on the Spring Boot backend (`backend/`) and React/MUI frontend (`frontend/`), SQL Server 2022. Sign-in is Microsoft Entra ID; roles come from the `roles` claim (Admin, Reader).

## Components

- `time` package in the backend: `TimeEntry` JPA entity, `TimeEntryRepository`, `TimeEntryController` (`POST /api/time-entries`, `PUT /api/time-entries/{id}`), request/response records with Bean Validation, never the entity.
- `NotificationClient`: a `RestClient` client for interface `notification.v1`, operation `POST /v1/notifications`, with a timeout and base address from `VORTEX_INTERFACE_URL_NOTIFICATION_V1`. Called after the save; any failure is caught and logged, the entry stays saved.
- Frontend `TimeEntryForm` page wrapped in `RequireSignIn`, using React Hook Form with a Zod schema (hours > 0, <= 24, two decimals; date not in the future; note <= 500) and TanStack Query; calls go through `apiFetch()`.

## Data

- Table `time_entry`: id, owner, entry_date, hours decimal(4,2), note nvarchar(500) null.
- Table `week_lock`: week_start (Monday), locked_by, locked_at.
- Table `audit_record`: id, occurred_at (datetime2, set by the database), actor (the signed-in user's subject), action (INSERT, UPDATE or DELETE), table_name, row_id, before_value and after_value (JSON of the changed columns, holding identifiers and hours, never the note text). It is append-only: the application's database account has INSERT-free, SELECT-only rights on it (only the triggers write it, running as the table owner), and no UPDATE or DELETE right, so the application cannot alter or remove a record. Each record is also written to the platform log stream as a structured line carrying the request identifier.
- Actor: on each request the application sets the database session's `SESSION_CONTEXT` key `actor` to the signed-in user's subject before it saves. The audit trigger refuses (THROW) a change made with no actor set, so no code path can write without a recorded "who".
- A trigger in `db/objects.sql` trims the note and collapses runs of spaces on insert and update, and refuses (THROW) an insert or update dated in a locked week, so every way of saving behaves the same. The controller maps that error to a problem-details response with a clear message.
- A second set of triggers in `db/objects.sql`, on `time_entry` and on `week_lock`, writes one `audit_record` row for every insert, update and delete in the same transaction as the change. Because they run in the database, an audit record is written whichever code path makes the change, and it commits or rolls back with the change.
- Schema changes, including `audit_record` and its triggers, are committed in `db/schema.sql` and `db/objects.sql` via `regenerate-schema`.

## Security

- Resource server with JWT; the owner is taken from the token, never the request. Only the owner may change an entry; the server enforces it.

## Observability

- Health at `/actuator/health`; Micrometer `Counter` `time_entries_saved` at `/actuator/prometheus`; one SLF4J log line per save.
- Save path does one database write and one bounded-time outside call, targeting under one second.
