# Answer 2: Users and roles

**Question.** Who uses Time entries, and what may each role do? We understand two roles from the identity provider: Reader (records and sees their own entries only) and Admin (does the same, plus sees everyone's entries and locks weeks). Is that right, and may a Reader also edit or delete their own entries on dates in an unlocked week?

**Answer.** Two roles. Reader: records entries, sees and sorts own entries and the daily chart; sees no "Everyone's entries" control. Admin: everything a Reader does, plus switches to everyone's entries and locks a week. Entries can be added and changed by their owner only while the week is unlocked.

**Answered by.** the autopilot policy (no person read it)

## Facts

- roles: Admin, Reader
- reader.scope: own entries only
- admin.scope: own and everyone's entries; locks weeks
- entry.edit_when_unlocked: owner may change own entries

## Statements it records

- A Reader can record, see and sort only their own time entries and is not offered the Everyone's entries control.
- An Admin can do everything a Reader can and can also switch the table to everyone's entries.
- Only an Admin can lock a week; a Reader cannot.
- An entry's owner can change their own entry only while its week is not locked.
