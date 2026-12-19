## 1. Data model

- [ ] 1.1 Add the LockedWeek entity, the daily totals view and the lock_week stored procedure; regenerate schema.sql
- [ ] 1.2 Block adding or changing entries dated in a locked week

## 2. Backend

- [ ] 2.1 Own-entries and Admin all-entries endpoints, paged, newest first
- [ ] 2.2 Daily totals endpoint reading the view
- [ ] 2.3 Holidays client with country claim and default, and failure fallback
- [ ] 2.4 Admin lock-week endpoint calling the stored procedure

## 3. Frontend

- [ ] 3.1 Review page with sortable table and Everyone's entries control for Admin only
- [ ] 3.2 Daily totals chart with holiday marks and unavailable notice

## 4. Tests

- [ ] 4.1 Admin and Reader sign-in tests, lock behaviour, holidays failure, one-second load
