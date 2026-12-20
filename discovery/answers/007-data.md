# Answer 7: Data and integrations

**Question.** For the data the product keeps: a time entry holds owner, date, hours (two decimals) and note; the database (SQL Server) tidies the note on store, provides a view of total hours per day, and a stored procedure that locks a week. Should the view total per user per day for a Reader and across all users for an Admin, and should week locks be stored in the database so the save checks them?

**Answer.** Yes. Entries are stored with owner, date, hours and note. The view gives total hours per day per user, and the Admin's everyone view sums across users. Locked weeks are stored by the stored procedure (week start Monday, who locked, when), and saving or changing an entry dated in a locked week is refused.

**Answered by.** the autopilot policy (no person read it)

## Facts

- data.entry: owner, date, hours, note
- data.daily_totals: database view per user per day
- data.week_lock: stored procedure records locked week, checked on save
- data.note_tidy: trim and collapse spaces in database

## Statements it records

- The database stores each entry's note trimmed with runs of spaces collapsed to one, whichever way the entry is saved.
- A database view provides total hours per day, per user, and the chart reads it.
- A stored procedure locks a week, and no entry dated in a locked week can be added or changed.
