## Context

New code on the Spring Boot backend (`backend/`) and React/MUI frontend (`frontend/`), SQL Server 2022. Sign-in is Microsoft Entra ID; roles come from the `roles` claim (Admin, Reader).

## Components

- `time` package in the backend: `TimeEntry` JPA entity, `TimeEntryRepository`, `TimeEntryController` (`POST /api/time-entries`, `PUT /api/time-entries/{id}`), request/response records with Bean Validation, never the entity.
- `NotificationClient`: a `RestClient` client for interface `notification.v1`, operation `POST /v1/notifications`, with a timeout and base address from `VORTEX_INTERFACE_URL_NOTIFICATION_V1`. Called after the save; any failure is caught and logged, the entry stays saved.
- Frontend `TimeEntryForm` page wrapped in `RequireSignIn`, using React Hook Form with a Zod schema (hours > 0, <= 24, two decimals; date not in the future; note <= 500) and TanStack Query; calls go through `apiFetch()`.

## Data

- Table `time_entry`: id, owner, entry_date, hours decimal(4,2), note nvarchar(500) null.
- Table `week_lock`: week_start (Monday), locked_by, locked_at.
- A trigger in `db/objects.sql` trims the note and collapses runs of spaces on insert and update, and refuses (THROW) an insert or update dated in a locked week, so every way of saving behaves the same. The controller maps that error to a problem-details response with a clear message.
- Schema changes are committed in `db/schema.sql` via `regenerate-schema`.

## Security

- Resource server with JWT; the owner is taken from the token, never the request. Only the owner may change an entry; the server enforces it.

## Observability

- Health at `/actuator/health`; Micrometer `Counter` `time_entries_saved` at `/actuator/prometheus`; one SLF4J log line per save.
- Save path does one database write and one bounded-time outside call, targeting under one second.
