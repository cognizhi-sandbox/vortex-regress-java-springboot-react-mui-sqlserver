## 1. Data model

- [ ] 1.1 Define the TimeEntry entity (owner, date, hours, note) and repository (CGNZ101-T-0007; Record form; Entry ownership)
- [ ] 1.2 Add the week_lock table and the note-tidy and locked-week trigger in db/objects.sql (CGNZ101-T-0007; Note tidied by the database; Locked week refused)
- [ ] 1.3 Regenerate db/schema.sql (CGNZ101-T-0007; Note tidied by the database)

## 2. Backend

- [ ] 2.1 Add the save and update endpoints with validation and owner-only checks (CGNZ101-T-0007; Entry value rules; Entries checked individually; Optional note length; Entry ownership; Role scope; Save latency)
- [ ] 2.2 Add the Notification client with timeout, failure logged and not blocking the save (CGNZ101-T-0007; Notify on save; Notification failure tolerated)
- [ ] 2.3 Add the saved-entries counter and a log line per save; confirm health endpoint (CGNZ101-T-0007; Saved-entry metric; Log line per save; Health endpoint)
- [ ] 2.4 Configure Microsoft Entra ID sign-in and the Admin and Reader roles (CGNZ101-T-0007; Sign-in and roles; Role scope)

## 3. Frontend

- [ ] 3.1 Build the form with Date, Hours, Note and Save, with browser checks matching the server (CGNZ101-T-0007; Record form; Entry value rules)
