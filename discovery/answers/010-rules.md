# Answer 10: Rules and policies

**Question.** Which rules decide what may be saved and locked? We understand: hours above 0 and at most 24 (two decimals); date not in the future; the same rules in browser and server; a week runs Monday to Sunday; only an Admin locks a week; a locked week is final; only the owner changes an entry. Is that complete? Is there a limit on total hours per day across several entries?

**Answer.** That list is complete. No separate limit on total hours per day across entries; each entry is checked on its own.

**Answered by.** the autopilot policy (no person read it)

## Facts

- rules.hours: above 0, at most 24, two decimals
- rules.date: not in the future
- rules.week: Monday to Sunday
- rules.lock: Admin only, final
- rules.daily_total_cap: none

## Statements it records

- Hours must be more than 0 and at most 24, checked in the browser and on the server.
- The date cannot be in the future, checked in the browser and on the server.
- Only an Admin can lock a week, and a locked week cannot be unlocked.
