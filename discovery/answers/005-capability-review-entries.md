# Answer 5: Review entries

**Question.** For Review entries: the user sees own entries newest first in a sortable table, plus a chart of total hours per day (from a database view) that marks public holidays of the user's country from the Holidays service. An Admin switches to everyone's entries with a control labelled Everyone's entries and can lock a week through a stored procedure. Two things the sources leave open: where does the user's country come from, and does a week run Monday to Sunday?

**Answer.** Country comes from a sign-in attribute (the identity provider's country claim), with a configured default country when it is missing. A week runs Monday to Sunday. If the Holidays service is unavailable the chart still shows without holiday marks. Locking a week is final for this scope; there is no unlock. Everyone's entries shows the owner's name in an extra column.

**Answered by.** the autopilot policy (no person read it)

## Facts

- review.default_sort: newest first
- review.chart: total hours per day from database view
- review.country_source: sign-in country claim, configured default when missing
- review.week: Monday to Sunday
- review.admin_toggle_label: Everyone's entries
- review.reader_toggle: not offered
- review.week_lock: Admin only, stored procedure, no unlock
- review.holidays_failure: chart shown without holiday marks

## Statements it records

- The user sees their own entries newest first in a table they can sort.
- A chart shows total hours per day, read from a database view and not computed in the page.
- The chart marks the public holidays of the user's country, read from the Holidays service through its published contract; if that service is unavailable the chart still shows without the marks.
- An Admin can switch the table to everyone's entries with a control labelled Everyone's entries; a Reader is not offered the control and cannot read other users' entries through the server either.
- An Admin can lock a Monday to Sunday week through a stored procedure the application calls; once locked, no entry dated in that week can be added or changed.
- Only an Admin can lock a week; the server refuses the lock for a Reader.
