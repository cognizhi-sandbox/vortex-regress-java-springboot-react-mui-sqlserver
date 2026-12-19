# Answer 11: Rules and policies

**Question.** Which business rules must hold? Is this the full set: hours more than 0 and at most 24 per entry; date not in the future; a note up to 500 characters; a locked Monday-to-Sunday week blocks adding entries dated in it; locking a locked week does nothing; only an Admin may lock; a Reader sees only their own entries? And may several entries exist for the same user and date?

**Answer.** Yes, that is the full set, and several entries for the same user and date are allowed, with the chart summing them. The server enforces every rule, not only the browser.

**Answered by.** the autopilot policy (no person read it)

## Facts

- rule.entry.hours: more than 0 and at most 24
- rule.entry.date: not in the future
- rule.entry.same_day: several entries per user and date allowed
- rule.lock.who: Admin only
- rule.lock.repeat: no effect

## Statements it records

- The server rejects hours of 0 or less, or more than 24, and a date in the future.
- Several entries for one user and date are allowed and the daily total sums them.
- Only an Admin may lock a week; locking a locked week does nothing.
