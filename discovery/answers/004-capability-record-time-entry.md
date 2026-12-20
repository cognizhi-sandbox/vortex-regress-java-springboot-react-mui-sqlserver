# Answer 4: Record a time entry

**Question.** For Record a time entry: a signed-in user fills Date, Hours and Note and presses Save. Hours must be above 0 and at most 24, the date cannot be in the future, and the browser and server apply the same rules. The database trims the note and collapses runs of spaces. On save, the Notification service is told through its contract (POST /v1/notifications). If the Notification service is down, should the entry still be saved, with the failure logged? And is the note optional, with a maximum length of 500 characters?

**Answer.** Yes. The entry is saved even when Notification fails, and the failure is logged. Note is optional, up to 500 characters after tidying. Hours allow up to two decimals. Saving into a locked week is refused with a clear message. Saving answers within 1 second.

**Answered by.** the autopilot policy (no person read it)

## Facts

- entry.fields: Date, Hours, Note
- entry.hours_range: above 0, at most 24
- entry.date_rule: not in the future
- entry.note_max_length: 500
- entry.note_required: no
- entry.save_latency: 1s
- entry.notification_failure: entry still saved, failure logged
- entry.locked_week: save refused

## Statements it records

- The form shows fields labelled Date, Hours and Note and a Save button.
- Hours must be more than 0 and at most 24; the date cannot be in the future; the browser and the server both check this.
- The database stores the note with spaces trimmed at both ends and runs of spaces made one, on every way of saving.
- When an entry is saved, the application tells the Notification service through its published contract; a Notification failure does not stop the entry from being saved and is logged.
- Saving an entry answers within one second.
- The application reports its health, counts saved entries as a Prometheus-readable metric, and writes a log line for each save.
- A save into a locked week is refused with a clear message.
