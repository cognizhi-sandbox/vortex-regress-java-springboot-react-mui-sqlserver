# Answer 3: Scope: in and out

**Question.** Is the scope exactly two features after the site shell, built in this order and each kept whole: (1) Record a time entry, and (2) Review entries (own-entries table, daily-hours chart with public holidays, Admin 'Everyone's entries' switch, and Admin week lock)? Is anything else, such as deleting entries, exports, approvals or reminders, explicitly out of scope?

**Answer.** Yes. Exactly two features in this order: Record a time entry, then Review entries (including the week lock). Out of scope: deleting entries, exports, approval workflows, reminders, and any other notification beyond the one sent on save.

**Answered by.** the autopilot policy (no person read it)

## Facts

- scope.features: 2
- scope.order: Record a time entry, then Review entries
- scope.week_lock_in: Review entries
- scope.out: delete entries, exports, approvals, reminders

## Statements it records

- The product is delivered as exactly two features after the site shell: Record a time entry, then Review entries.
- Neither feature is split into smaller features.
- The week lock is part of Review entries.
