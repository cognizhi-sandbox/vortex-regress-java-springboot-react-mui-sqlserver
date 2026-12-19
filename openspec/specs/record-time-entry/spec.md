# record-time-entry Specification

## Purpose

TBD - created by archiving change cgnz92-i-0003-record-a-time-entry. Update Purpose after archive.

## Requirements

### Requirement: Entry data and ownership

ID: CGNZ92-R-0004
Recovered from: IV-0b5134e1-217500db-001
A saved entry SHALL hold user id, date, hours (decimal), tidied note and created time, and SHALL be stored for the signed-in user.

#### Scenario: Entry stored for the signed-in user

ID: CGNZ92-R-0004.01

- **GIVEN** a signed-in user with id U1
- **WHEN** the user saves an entry for a date with 7.5 hours and a note
- **THEN** the stored entry holds user id U1, that date, 7.5 hours, the tidied note and a created time

### Requirement: No edit or delete

ID: CGNZ92-R-0005
Recovered from: IV-0b5134e1-217500db-002
The application SHALL NOT let users edit or delete saved entries, and the table SHALL NOT offer it.

#### Scenario: Edit and delete refused

ID: CGNZ92-R-0005.01

- **GIVEN** a saved entry
- **WHEN** a user tries to change or delete it
- **THEN** no such operation exists and the table offers no edit or delete control

### Requirement: Record form fields

ID: CGNZ92-R-0006
Recovered from: IV-0b5134e1-3f31c900-001
The record form SHALL show fields labelled Date, Hours and Note and be sent with a button labelled Save.

#### Scenario: Form is displayed

ID: CGNZ92-R-0006.01

- **GIVEN** a signed-in user
- **WHEN** the record page opens
- **THEN** fields labelled Date, Hours and Note and a Save button are shown

### Requirement: Database tidies the note

ID: CGNZ92-R-0007
Recovered from: IV-0b5134e1-3f31c900-002
The database SHALL tidy the note as it is stored (trim spaces at both ends, collapse runs of spaces to one) so every save path stores it the same way.

#### Scenario: Note is tidied on any save path

ID: CGNZ92-R-0007.01

- **GIVEN** a note " worked on report "
- **WHEN** the entry is saved by any path
- **THEN** the stored note is "worked on report"

### Requirement: Notification failure does not undo the save

ID: CGNZ92-R-0008
Recovered from: IV-0b5134e1-3f31c900-003
If the Notification call fails or times out, the entry SHALL stay saved, the failure SHALL be logged, and the user SHALL still see success.

#### Scenario: Notification service is down

ID: CGNZ92-R-0008.01

- **GIVEN** the Notification service fails or times out
- **WHEN** a user saves an entry
- **THEN** the entry stays saved, the failure is logged and the user sees success

### Requirement: Hours and date rules

ID: CGNZ92-R-0011
Recovered from: IV-0b5134e1-8f6923d4-001
The browser form and the server SHALL both reject an entry whose hours are not more than 0 and at most 24, or whose date is in the future.

#### Scenario: Hours out of range

ID: CGNZ92-R-0011.01

- **GIVEN** an entry with 0 or 25 hours
- **WHEN** it is submitted in the browser or to the server
- **THEN** it is rejected and nothing is saved

#### Scenario: Future date

ID: CGNZ92-R-0011.02

- **GIVEN** an entry dated tomorrow
- **WHEN** it is submitted in the browser or to the server
- **THEN** it is rejected and nothing is saved

#### Scenario: Hours at the limit

ID: CGNZ92-R-0011.03

- **GIVEN** an entry with 24 hours dated today
- **WHEN** it is submitted
- **THEN** it is saved

### Requirement: Note length

ID: CGNZ92-R-0012
Recovered from: IV-0b5134e1-8f6923d4-002
A note SHALL be at most 500 characters, and the server SHALL enforce this.

#### Scenario: Note of 501 characters

ID: CGNZ92-R-0012.01

- **GIVEN** a note of 501 characters
- **WHEN** it is sent to the server
- **THEN** the server rejects it

#### Scenario: Note of 500 characters

ID: CGNZ92-R-0012.02

- **GIVEN** a note of 500 characters
- **WHEN** it is sent to the server
- **THEN** the entry is saved

### Requirement: Several entries per day

ID: CGNZ92-R-0013
Recovered from: IV-0b5134e1-8f6923d4-003
Several entries for the same user and date SHALL be allowed.

#### Scenario: Two entries on one date

ID: CGNZ92-R-0013.01

- **GIVEN** a user with an entry on a date
- **WHEN** the user saves a second entry for that date
- **THEN** both entries are stored

### Requirement: Save response time

ID: CGNZ92-R-0023
Recovered from: IV-0b5134e1-a2cb83f5-001
Saving an entry SHALL answer within one second, measured at the server.

#### Scenario: Save answers in time

ID: CGNZ92-R-0023.01

- **GIVEN** a valid entry
- **WHEN** it is saved
- **THEN** the server answers within one second

### Requirement: Saved entries metric

ID: CGNZ92-R-0024
Recovered from: IV-0b5134e1-a2cb83f5-002
The application SHALL expose a Prometheus-readable metric counting saved entries.

#### Scenario: Counter increases

ID: CGNZ92-R-0024.01

- **GIVEN** the metric at /actuator/prometheus
- **WHEN** an entry is saved
- **THEN** the saved-entries count has increased by one

### Requirement: Log line per save

ID: CGNZ92-R-0025
Recovered from: IV-0b5134e1-a2cb83f5-003
The application SHALL write one log line per save, with no secrets and no personal data beyond the user id.

#### Scenario: One clean log line

ID: CGNZ92-R-0025.01

- **GIVEN** a user saves an entry
- **WHEN** the save completes
- **THEN** exactly one log line is written, holding the user id and no note text or secret

### Requirement: Notify after save

ID: CGNZ92-R-0027
Recovered from: IV-0b5134e1-ce4188ad-001
After an entry is saved, the application SHALL send it to the Notification service v1 (POST /v1/notifications).

#### Scenario: Entry is sent

ID: CGNZ92-R-0027.01

- **GIVEN** a saved entry
- **WHEN** the save completes
- **THEN** the application sends it to POST /v1/notifications
