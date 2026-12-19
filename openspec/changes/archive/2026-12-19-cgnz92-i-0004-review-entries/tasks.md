## 1. Data model

- [x] 1.1 Add the LockedWeek entity, the daily totals view and the lock_week stored procedure; regenerate schema.sql (CGNZ92-T-0016; CGNZ92-R-0014, CGNZ92-R-0015, CGNZ92-R-0017, CGNZ92-R-0022)
- [x] 1.2 Block adding or changing entries dated in a locked week (CGNZ92-T-0016; CGNZ92-R-0014)

## 2. Backend

- [x] 2.1 Own-entries and Admin all-entries endpoints, paged, newest first (CGNZ92-T-0016; CGNZ92-R-0016, CGNZ92-R-0018, CGNZ92-R-0026)
- [x] 2.2 Daily totals endpoint reading the view (CGNZ92-T-0016; CGNZ92-R-0017)
- [x] 2.3 Holidays client with country claim and default, and failure fallback (CGNZ92-T-0016; CGNZ92-R-0019, CGNZ92-R-0020, CGNZ92-R-0021)
- [x] 2.4 Admin lock-week endpoint calling the stored procedure (CGNZ92-T-0016; CGNZ92-R-0022, CGNZ92-R-0015)

## 3. Frontend

- [x] 3.1 Review page with sortable table and Everyone's entries control for Admin only (CGNZ92-T-0016; CGNZ92-R-0016, CGNZ92-R-0018)
- [x] 3.2 Daily totals chart with holiday marks and unavailable notice (CGNZ92-T-0016; CGNZ92-R-0017, CGNZ92-R-0019, CGNZ92-R-0021)

## 4. Tests

- [x] 4.1 Admin and Reader sign-in tests, lock behaviour, holidays failure, one-second load (CGNZ92-T-0016; CGNZ92-R-0014, CGNZ92-R-0018, CGNZ92-R-0021, CGNZ92-R-0022, CGNZ92-R-0026)
