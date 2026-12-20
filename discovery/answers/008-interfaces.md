# Answer 8: Other systems

**Question.** Which other systems does Time entries send data to or read data from? We understand two: the Notification service (told on each save, POST /v1/notifications) and the Holidays service (read for the chart, GET /api/v3/PublicHolidays/{year}/{countryCode}). Is anything else involved, such as payroll or an existing internal system?

**Answer.** Two systems only: Notification (sent to on each save) and Holidays (read for the chart's public-holiday marks). No payroll or other internal system.

**Answered by.** the autopilot policy (no person read it)

## Facts

- system.notification: Notification
- system.holidays: Holidays
