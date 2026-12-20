## 1. Data model

- [ ] 1.1 Define the TimeEntry entity (owner, date, hours, note) and repository
- [ ] 1.2 Add the week_lock table and the note-tidy and locked-week trigger in db/objects.sql
- [ ] 1.3 Regenerate db/schema.sql

## 2. Backend

- [ ] 2.1 Add the save and update endpoints with validation and owner-only checks
- [ ] 2.2 Add the Notification client with timeout, failure logged and not blocking the save
- [ ] 2.3 Add the saved-entries counter and a log line per save; confirm health endpoint
- [ ] 2.4 Configure Microsoft Entra ID sign-in and the Admin and Reader roles

## 3. Frontend

- [ ] 3.1 Build the form with Date, Hours, Note and Save, with browser checks matching the server
