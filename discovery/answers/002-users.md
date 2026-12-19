# Answer 2: Users and roles

**Question.** Who uses Time entries, and what may each role do? The brief names two roles, Admin and Reader. Is this right: a Reader records and reviews only their own entries; an Admin does the same and also reviews everyone's entries and locks weeks?

**Answer.** Two roles, both signed in through the project's identity provider. Reader: records and reviews their own entries only. Admin: everything a Reader can do, plus viewing everyone's entries (Everyone's entries control) and locking a week. No anonymous access.

**Answered by.** the autopilot policy (no person read it)

## Facts

- roles: Admin, Reader
- role.reader.scope: own entries only
- role.admin.scope: own entries, everyone's entries, lock a week
- access.anonymous: none

## Statements it records

- A Reader can record and review only their own time entries.
- An Admin can record and review their own entries and can also review everyone's entries.
- Only an Admin can lock a week.
- Every user must be signed in to use the product.
