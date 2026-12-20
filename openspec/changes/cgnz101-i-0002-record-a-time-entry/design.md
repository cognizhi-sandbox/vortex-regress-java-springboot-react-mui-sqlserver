## Context

New code on the Spring Boot backend (`backend/`) and React/MUI frontend (`frontend/`), SQL Server 2022. Sign-in is Microsoft Entra ID; roles come from the `roles` claim (Admin, Reader).

## Components

- `time` package in the backend: `TimeEntry` JPA entity, `TimeEntryRepository`, `TimeEntryController` (`POST /api/time-entries`, `PUT /api/time-entries/{id}`), request/response records with Bean Validation, never the entity. Both endpoints require sign-in and a role check with `@PreAuthorize`, denied by default.
- Idempotency (AVL-006, API-105): `POST /api/time-entries` requires an `Idempotency-Key` header (1 to 64 characters, validated). A `TimeEntryIdempotency` entity stores the key with the signed-in user, a hash of the request body and the stored response (entry id and status), under a unique constraint on (user, key). The key row is written in the same transaction as the `TimeEntry`. A repeat with the same key and body returns the stored response and creates no second entry; a repeat with the same key and a different body is refused with 422 problem details. `PUT /api/time-entries/{id}` replaces the whole entry, so repeating it has the same effect. `TimeEntryIdempotency` is part of the regenerated `db/schema.sql`.
- Audit (ACC-003, SEC-112): a `TimeEntryAudit` entity (user, action `CREATE` or `UPDATE`, entry id, time) is written in the same transaction as the `TimeEntry` on both POST and PUT, from the service that makes the change so no code path skips it. The application's database account has insert and select rights on this table only, so it cannot alter or delete a record. The entity is part of the regenerated `db/schema.sql`.
- Input limits (SEC-104): Bean Validation runs on every request record and on every request parameter before business logic uses it. The maximum request body is 16 KB, set with `server.tomcat.max-http-form-post-size` and `server.tomcat.max-swallow-size` plus a request-size filter; a larger body is refused with 413 as problem details.
- Database time limits (AVL-002, DATA-111): the HikariCP connection timeout is 5 s, and each statement has a query timeout of 5 s (`spring.jpa.properties.jakarta.persistence.query.timeout=5000`).
- `NotificationClient`: a `RestClient` client for interface `notification.v1`, operation `POST /v1/notifications`, with base address from `VORTEX_INTERFACE_URL_NOTIFICATION_V1`. Its connect timeout is 3 s and its read timeout is 5 s, set once in the client's configuration, together with the error mapping (ARC-105). It makes one attempt and no retry, because the call is not safe to repeat. It is called after the save transaction has committed, never inside it. A lost notification is acceptable for this capability: any failure is caught, logged once with the entry id and the request identifier, and the entry stays saved.
- Frontend `TimeEntryForm` page wrapped in `RequireSignIn`, using React Hook Form with a Zod schema (hours > 0, <= 24, two decimals; date not in the future; note <= 500) and TanStack Query; calls go through `apiFetch()`, and a create sends a new `Idempotency-Key` per submission, reused if the same submission is retried.

## Data

- Table `time_entry`: id, owner, entry_date, hours decimal(4,2), note nvarchar(500) null.
- Table `week_lock`: week_start (Monday), locked_by, locked_at.
- Table `audit_record`: id, occurred_at (datetime2, set by the database), actor (the signed-in user's subject), action (INSERT, UPDATE or DELETE), table_name, row_id, before_value and after_value (JSON of the changed columns, holding identifiers and hours, never the note text). It is append-only: the application's database account has INSERT-free, SELECT-only rights on it (only the triggers write it, running as the table owner), and no UPDATE or DELETE right, so the application cannot alter or remove a record. Each record is also written to the platform log stream as a structured line carrying the request identifier.
- Actor: on each request the application sets the database session's `SESSION_CONTEXT` key `actor` to the signed-in user's subject before it saves. The audit trigger refuses (THROW) a change made with no actor set, so no code path can write without a recorded "who".
- A trigger in `db/objects.sql` trims the note and collapses runs of spaces on insert and update, and refuses (THROW) an insert or update dated in a locked week, so every way of saving behaves the same. The controller maps that error to a problem-details response with a clear message.
- A second set of triggers in `db/objects.sql`, on `time_entry` and on `week_lock`, writes one `audit_record` row for every insert, update and delete in the same transaction as the change. Because they run in the database, an audit record is written whichever code path makes the change, and it commits or rolls back with the change.
- Schema changes, including `audit_record` and its triggers, are committed in `db/schema.sql` and `db/objects.sql` via `regenerate-schema`.

## Security

Guideline version: v1.0.0.

- Resource server with JWT; the owner is taken from the token, never the request. Only the owner may change an entry; the server enforces it.
- Every endpoint that reads or changes data requires a signed-in user. The permission check is one shared, deny-by-default rule in the Spring Security configuration, not written in each handler. An endpoint is public only when it is on the named public list.
- Every change to an entry writes an audit record of who (the token subject), what and when. The record is inserted into an append-only audit table in the same database transaction as the change, so the change and its record succeed or fail together and no code path can skip it. The application's database account has insert and select rights on that table and no update or delete right. The same record is also written as a structured line to the platform log stream.

Rules this capability touches (section: Security):
- ACC-001, SEC-102: sign-in is required on every data entry point, through one shared deny-by-default check; only the named public list is exempt.
- ACC-002: permission is checked on the server, and the request is refused unless granted. The owner comes from the token.
- ACC-003, SEC-112: each change writes an audit record of who, what and when, in one transaction with the change, into a table the application account may only insert into, and to the platform log stream.
- SEC-117: the application reaches the database with an account that is not an administrator and does not own the schema.
- GOV-102: this section names guideline version v1.0.0 and lists the keys it answers.

## Observability

- Health signals: `/actuator/health/liveness` (alive) and `/actuator/health/readiness` (able to serve). Readiness includes the SQL Server connection (the `db` health indicator), the data store the service cannot work without. The notification.v1 service is not a readiness dependency, because saving does not fail without it.
- Metrics: Micrometer `Counter` `time_entries_saved` at `/actuator/prometheus`.
- Request identifier: a servlet filter, the first in the backend's chain, takes the incoming `X-Request-Id` header only when it matches `^[A-Za-z0-9-]{1,64}$`, and otherwise generates a UUID. It puts the value in the SLF4J MDC as `request_id`, sets it on the response, sends it as `X-Request-Id` on every outgoing call (the notification.v1 client), and includes it as a `requestId` property in every RFC 9457 problem-details error body.
- Logging: one SLF4J log line per save, written through Logback as JSON lines in Elastic Common Schema on standard output, never to a file. Every line carries level, time (`@timestamp`) and `request_id`. Logs hold identifiers (user id, time entry id) only, never personal data.
- Graceful shutdown: `server.shutdown=graceful` with `spring.lifecycle.timeout-per-shutdown-phase=30s`. On a stop signal the server stops taking new requests, finishes those in flight within 30 s, then closes the HikariCP pool and the outside-call client.
- Time limits on the SQL Server connection: HikariCP `connectionTimeout` of 5 s (time to get a connection) and JDBC `loginTimeout` of 5 s (time to connect); each statement has a limit of 5 s through the JDBC `queryTimeout` setting, and the save transaction has `@Transactional(timeout = 5)`.
- Time limits on the outside call: the notification.v1 `RestClient` has a connect timeout of 2 s and a read timeout of 5 s, set once in that client. The outside call is made after the database transaction commits, not inside it.
- Save path does one database write and one bounded-time outside call, targeting under one second.
