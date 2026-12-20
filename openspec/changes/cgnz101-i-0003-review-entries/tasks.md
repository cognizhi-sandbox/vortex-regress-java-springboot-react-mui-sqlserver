## 1. Data model

- [ ] 1.1 Add the daily totals view and the week lock table in db/objects.sql (CGNZ101-T-0012; Daily totals from a database view, Week lock record)
- [ ] 1.2 Add the lock-week stored procedure with no unlock path (CGNZ101-T-0012; Admin locks a week, A lock is final, Week lock record)

## 2. Backend

- [ ] 2.1 Add the entries list endpoints for own and everyone's scope with Admin authorisation (CGNZ101-T-0012; Own entries table, Everyone's entries for an Admin, Reader sees only own entries)
- [ ] 2.2 Add the daily totals endpoint reading the view (CGNZ101-T-0012; Daily totals from a database view, Everyone's entries for an Admin)
- [ ] 2.3 Add the week lock endpoint calling the stored procedure (CGNZ101-T-0012; Admin locks a week, Week lock record)
- [ ] 2.4 Add the Holidays client with country claim and default, failing soft (CGNZ101-T-0012; Holiday marks on the chart, User's country, Chart without the Holidays service)

## 3. Frontend

- [ ] 3.1 Build the sortable entries table and the Everyone's entries control (CGNZ101-T-0012; Own entries table, Everyone's entries for an Admin, Reader sees only own entries)
- [ ] 3.2 Build the daily chart with holiday marks and the lock-week action (CGNZ101-T-0012; Holiday marks on the chart, Chart without the Holidays service, Daily totals from a database view, Admin locks a week, A lock is final)
