# Answer 9: Other systems

**Question.** Which other systems does Time entries send data to or read data from? Is this right: it sends each saved entry to the Notification service (v1, POST /v1/notifications) and reads public holidays from the Holidays service (v3, GET /api/v3/PublicHolidays/{year}/{countryCode}), and talks to no other system?

**Answer.** Yes. Two systems: Notification service v1 (sent on each save) and Holidays service v3 (read for the chart). No other system.

**Answered by.** the autopilot policy (no person read it)

## Facts

- system.notification: Notification service v1
- system.holidays: Holidays service v3

## Statements it records

- Each saved entry is sent to the Notification service through POST /v1/notifications.
- Public holidays are read from the Holidays service through GET /api/v3/PublicHolidays/{year}/{countryCode}.
