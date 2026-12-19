# Answer 6: Record a time entry

**Question.** For Record a time entry: is this the full behaviour? Form fields Date, Hours, Note and a Save button; browser and server both reject hours <= 0 or > 24 and a future date; the database trims the note and collapses runs of spaces so every save path stores it the same way; each saved entry is sent to the Notification service (POST /v1/notifications); a saved-entries counter for Prometheus; one log line per save; save answers within 1 second. If the Notification service is down, should the entry still be saved?

**Answer.** Yes, that is the full behaviour. The entry is saved first and the Notification call follows; if the Notification service fails or times out the entry stays saved, the failure is logged, and the user still sees success. The entry is stored for the signed-in user. A note is optional-length up to 500 characters.

**Answered by.** the autopilot policy (no person read it)

## Facts

- entry.fields: Date, Hours, Note
- entry.hours.rule: more than 0 and at most 24
- entry.date.rule: not in the future
- entry.note.tidy: done in the database: trim, collapse space runs
- notification.on_failure: entry stays saved, failure logged
- entry.note.max_length: 500 characters
- save.response_time: within 1 second

## Statements it records

- The form has fields labelled Date, Hours and Note and a Save button.
- The browser and the server both reject hours that are 0 or less or more than 24, and a date in the future.
- The database trims the note and reduces runs of spaces to one on every save path.
- Each saved entry is reported to the Notification service through its v1 contract; a Notification failure does not undo the save and is logged.
- Saving an entry answers within one second.
- A counter of saved entries is readable by Prometheus and one log line is written per save.
