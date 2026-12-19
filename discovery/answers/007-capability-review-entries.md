# Answer 7: Review entries

**Question.** For Review entries: is this the full behaviour? Own entries newest first in a sortable table; a chart of total hours per day taken from a database view; an Everyone's entries control shown only to an Admin; public holidays of the user's country marked on the chart from the Holidays service (GET /api/v3/PublicHolidays/{year}/{countryCode}); an Admin week lock done by a stored procedure the application calls, after which no entry dated in that week can be added or changed. Where does the user's country come from, and what should the chart show if the Holidays service is unavailable?

**Answer.** Yes, that is the full behaviour. The country is the country code in the signed-in user's profile claim, with a product setting as the default when the claim is missing. If the Holidays service is unavailable the chart still shows hours without holiday marks and a short notice. A week runs Monday to Sunday. Locking an already locked week does nothing. Entries cannot be edited or deleted by users.

**Answered by.** the autopilot policy (no person read it)

## Facts

- review.table.order: own entries, newest first, sortable
- review.chart.source: database view of total hours per day
- review.everyone.visibility: Admin only
- holidays.country.source: country claim of the profile, product default when missing
- holidays.on_failure: chart without marks and a notice
- lock.mechanism: stored procedure called by the application
- lock.week: Monday to Sunday
- lock.effect: no entry dated in a locked week can be added or changed

## Statements it records

- The user sees their own entries newest first in a table they can sort.
- A chart shows total hours per day, read from a database view.
- An Admin can switch the table to everyone's entries with a control labelled Everyone's entries; a Reader is not offered it.
- The chart marks the public holidays of the user's country read from the Holidays service v3; if the service is unavailable the chart still shows hours.
- An Admin can lock a week through a stored procedure; no entry dated in a locked week can then be added or changed.
