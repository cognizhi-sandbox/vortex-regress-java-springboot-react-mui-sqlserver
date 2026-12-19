## 1. Data model

- [x] 1.1 Define the TimeEntry entity and repository, and regenerate schema.sql (CGNZ92-T-0012; CGNZ92-R-0004, CGNZ92-R-0013)
- [x] 1.2 Add the note-tidying trigger to db/objects.sql (CGNZ92-T-0012; CGNZ92-R-0007)

## 2. Backend

- [x] 2.1 Add the save endpoint with server validation, storing for the signed-in user (CGNZ92-T-0012; CGNZ92-R-0011, CGNZ92-R-0012)
- [x] 2.2 Add the Notification client with timeouts, and log failures without failing the save (CGNZ92-T-0012; CGNZ92-R-0008, CGNZ92-R-0027)
- [x] 2.3 Add the saved-entries counter and the per-save log line (CGNZ92-T-0012; CGNZ92-R-0024, CGNZ92-R-0025, CGNZ92-R-0023)

## 3. Frontend

- [x] 3.1 Build the record form with Date, Hours, Note and Save, validated in the browser (CGNZ92-T-0012; CGNZ92-R-0006, CGNZ92-R-0011)

## 4. Tests

- [x] 4.1 Test validation, tidying, no edit or delete, Notification failure, metric and one-second response (CGNZ92-T-0012; CGNZ92-R-0005, CGNZ92-R-0023)
