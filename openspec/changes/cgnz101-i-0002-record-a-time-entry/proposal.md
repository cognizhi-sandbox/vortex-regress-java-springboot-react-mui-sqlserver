## Why

People need to record the hours they worked on a date, with a short note, so that time is captured in one place. A Reader works with their own entries only; an Admin also reviews everyone's entries and locks weeks. The owner asked that saving be fast (within one second), that the database keep the note tidy and refuse entries in locked weeks, and that the Notification service be told on each save without ever blocking it.

## What Changes

- A form with Date, Hours and Note fields and a Save button, checked in the browser and on the server.
- A time entry stored with owner, date, hours and note; only its owner may change it, and only while its week is unlocked.
- The database trims the note and collapses runs of spaces; a locked week refuses saves and changes.
- The Notification service is told on each save (POST /v1/notifications); its failure is logged and does not stop the save.
- Sign-in with Microsoft Entra ID with roles Admin and Reader; health, a Prometheus counter of saved entries, and a log line per save.

## Capabilities

### New Capabilities
- `record-time-entry`: record a time entry.
