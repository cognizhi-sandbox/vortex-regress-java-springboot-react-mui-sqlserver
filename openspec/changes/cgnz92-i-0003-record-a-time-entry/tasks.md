## 1. Data model

- [ ] 1.1 Define the TimeEntry entity and repository, and regenerate schema.sql
- [ ] 1.2 Add the note-tidying trigger to db/objects.sql

## 2. Backend

- [ ] 2.1 Add the save endpoint with server validation, storing for the signed-in user
- [ ] 2.2 Add the Notification client with timeouts, and log failures without failing the save
- [ ] 2.3 Add the saved-entries counter and the per-save log line

## 3. Frontend

- [ ] 3.1 Build the record form with Date, Hours, Note and Save, validated in the browser

## 4. Tests

- [ ] 4.1 Test validation, tidying, no edit or delete, Notification failure, metric and one-second response
