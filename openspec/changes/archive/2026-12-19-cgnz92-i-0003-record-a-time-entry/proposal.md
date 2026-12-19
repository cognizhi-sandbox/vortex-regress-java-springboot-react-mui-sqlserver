## Why

People need to record the hours they worked on a date, with a short note. The owner wants a form with Date, Hours and Note and a Save button. Both the browser and the server check the rules. The database tidies the note, so every save path stores it the same way. Each saved entry is reported to the Notification service. The save is fast, counted and logged.

## What Changes

- A record form (Date, Hours, Note, Save) for signed-in users.
- A server endpoint that validates and stores an entry for the signed-in user.
- Database-side note tidying.
- A call to Notification v1 (POST /v1/notifications) after each save. A failure never undoes the save.
- A saved-entries metric for Prometheus and one log line per save.
- Saved entries cannot be edited or deleted.

## Impact

Backend `time entry` package, one entity and table, a database trigger, a Notification client, and a frontend record page.
