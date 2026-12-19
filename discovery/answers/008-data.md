# Answer 8: Data and integrations

**Question.** What data does Time entries keep? Is this right: one time entry holds user id, date, hours, tidied note and created time; a database view gives total hours per day (per user, and across all users for an Admin); a table of locked weeks holds the Monday date of each locked week; entries are kept with no deletion, and there is no data to migrate?

**Answer.** Yes. Entries: user id, date, hours (decimal), note (up to 500 characters, tidied by the database), created time. A view totals hours per day. A locked-weeks table keyed by the week's Monday. Entries are never deleted by users. No data is migrated.

**Answered by.** the autopilot policy (no person read it)

## Facts

- data.entry.fields: user id, date, hours, note, created time
- data.view.daily_hours: total hours per day, from a database view
- data.locked_weeks: table keyed by week Monday, written by the stored procedure
- data.migration: none
- data.entry.deletion: not offered

## Statements it records

- A time entry stores user id, date, hours, a tidied note of at most 500 characters and the created time.
- A database view returns total hours per day.
- Locked weeks are stored in the database and written only by the lock stored procedure.
