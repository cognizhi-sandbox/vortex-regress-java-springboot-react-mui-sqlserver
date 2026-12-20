# record-time-entry Specification

## Purpose

TBD - created by archiving change cgnz101-i-0002-record-a-time-entry. Update Purpose after archive.

## Requirements

### Requirement: Entry value rules

ID: CGNZ101-R-0001
Recovered from: IV-2d38dc15-5486d91f-001
Hours MUST be more than 0 and at most 24, with up to two decimals, and the date MUST NOT be in the future; the browser SHALL check these before sending and the server SHALL apply the same rules.

#### Scenario: Valid entry

ID: CGNZ101-R-0001.01

- **GIVEN** a signed-in user
- **WHEN** they save 7.5 hours dated today
- **THEN** the entry is stored

#### Scenario: Hours too high

ID: CGNZ101-R-0001.02

- **GIVEN** a signed-in user
- **WHEN** they save 24.5 hours
- **THEN** the entry is refused by the browser and, if sent, by the server

#### Scenario: Future date

ID: CGNZ101-R-0001.03

- **GIVEN** a signed-in user
- **WHEN** they save an entry dated tomorrow
- **THEN** the entry is refused

### Requirement: Entries checked individually

ID: CGNZ101-R-0002
Recovered from: IV-2d38dc15-5486d91f-002
Each entry MUST be checked on its own; there SHALL be no limit on total hours per day across several entries.

#### Scenario: Several entries in a day

ID: CGNZ101-R-0002.01

- **GIVEN** a user with 20 hours already saved on a date
- **WHEN** they save another 8 hours that date
- **THEN** the entry is saved

### Requirement: Record form

ID: CGNZ101-R-0010
Recovered from: IV-2d38dc15-89610683-001
The form SHALL show fields labelled Date, Hours and Note and a Save button, and a signed-in user SHALL be able to record hours worked on a date with a short note.

#### Scenario: Form shown

ID: CGNZ101-R-0010.01

- **GIVEN** a signed-in user
- **WHEN** the form is opened
- **THEN** fields labelled Date, Hours and Note and a Save button are shown

#### Scenario: Entry saved

ID: CGNZ101-R-0010.02

- **GIVEN** a signed-in user
- **WHEN** they fill the fields and press Save
- **THEN** the entry is stored with them as owner

### Requirement: Optional note length

ID: CGNZ101-R-0011
Recovered from: IV-2d38dc15-89610683-002
The note SHALL be optional and at most 500 characters after tidying.

#### Scenario: No note

ID: CGNZ101-R-0011.01

- **GIVEN** a signed-in user
- **WHEN** they save without a note
- **THEN** the entry is saved

#### Scenario: Note too long

ID: CGNZ101-R-0011.02

- **GIVEN** a signed-in user
- **WHEN** they save a note of 501 characters after tidying
- **THEN** the entry is refused

### Requirement: Notify on save

ID: CGNZ101-R-0012
Recovered from: IV-2d38dc15-89610683-003
When an entry is saved, the application SHALL tell the Notification service through its published contract (POST /v1/notifications).

#### Scenario: Notification sent

ID: CGNZ101-R-0012.01

- **GIVEN** a valid entry
- **WHEN** it is saved
- **THEN** POST /v1/notifications is called once

### Requirement: Notification failure tolerated

ID: CGNZ101-R-0013
Recovered from: IV-2d38dc15-89610683-004
If the Notification service fails, the entry SHALL still be saved and the failure SHALL be logged.

#### Scenario: Notification down

ID: CGNZ101-R-0013.01

- **GIVEN** the Notification service answers with an error
- **WHEN** an entry is saved
- **THEN** the entry is stored and the failure is logged

### Requirement: Note tidied by the database

ID: CGNZ101-R-0014
Recovered from: IV-2d38dc15-96854d07-001
The database SHALL trim spaces at both ends of the note and collapse runs of spaces to one as it is stored, so every way of saving an entry stores it the same way.

#### Scenario: Spaces tidied

ID: CGNZ101-R-0014.01

- **GIVEN** a note of " worked on x "
- **WHEN** the entry is stored by any route
- **THEN** the stored note is "worked on x"

### Requirement: Locked week refused

ID: CGNZ101-R-0015
Recovered from: IV-2d38dc15-96854d07-002
Saving or changing an entry dated in a locked week SHALL be refused with a clear message.

#### Scenario: Save into locked week

ID: CGNZ101-R-0015.01

- **GIVEN** the week of the date is locked
- **WHEN** an entry is saved
- **THEN** it is refused with a message that the week is locked

#### Scenario: Change in locked week

ID: CGNZ101-R-0015.02

- **GIVEN** an existing entry in a locked week
- **WHEN** its owner changes it
- **THEN** the change is refused with a clear message

### Requirement: Save latency

ID: CGNZ101-R-0018
Recovered from: IV-2d38dc15-ac017f38-001
Saving an entry SHALL answer within one second.

#### Scenario: Normal save

ID: CGNZ101-R-0018.01

- **GIVEN** a valid entry
- **WHEN** it is saved
- **THEN** the answer arrives within one second

### Requirement: Health endpoint

ID: CGNZ101-R-0019
Recovered from: IV-2d38dc15-ac017f38-002
The application SHALL report its health through a health endpoint.

#### Scenario: Health asked

ID: CGNZ101-R-0019.01

- **GIVEN** the application is running
- **WHEN** the health endpoint is requested
- **THEN** it reports its status

### Requirement: Saved-entry metric

ID: CGNZ101-R-0020
Recovered from: IV-2d38dc15-ac017f38-003
The application SHALL count saved entries in a metric that Prometheus can read.

#### Scenario: Counter rises

ID: CGNZ101-R-0020.01

- **GIVEN** the metric reads N
- **WHEN** an entry is saved
- **THEN** the Prometheus endpoint shows N+1

### Requirement: Log line per save

ID: CGNZ101-R-0021
Recovered from: IV-2d38dc15-ac017f38-004
The application SHALL write one log line for each save.

#### Scenario: Save logged

ID: CGNZ101-R-0021.01

- **GIVEN** an entry is saved
- **WHEN** the save completes
- **THEN** exactly one log line records it

### Requirement: Sign-in and roles

ID: CGNZ101-R-0022
Recovered from: IV-2d38dc15-b5a7fdd4-001
Users SHALL sign in with Microsoft Entra ID (tenant 01db967d-fdb3-4a44-a78f-f39d17a86045), and the roles Admin and Reader SHALL be read from the roles claim.

#### Scenario: Role read

ID: CGNZ101-R-0022.01

- **GIVEN** a token whose roles claim holds Admin
- **WHEN** the user calls the application
- **THEN** they are treated as an Admin

#### Scenario: No token

ID: CGNZ101-R-0022.02

- **GIVEN** a request without a token
- **WHEN** it reaches a protected endpoint
- **THEN** it is answered 401

### Requirement: Entry ownership

ID: CGNZ101-R-0023
Recovered from: IV-2d38dc15-e1f40753-001
A time entry SHALL be stored with owner, date, hours and note, and only its owner MAY change it, and only while its week is unlocked.

#### Scenario: Owner changes

ID: CGNZ101-R-0023.01

- **GIVEN** an entry in an unlocked week
- **WHEN** its owner changes it
- **THEN** the change is stored

#### Scenario: Other user changes

ID: CGNZ101-R-0023.02

- **GIVEN** an entry owned by someone else
- **WHEN** another user changes it
- **THEN** the change is refused

### Requirement: Role scope

ID: CGNZ101-R-0024
Recovered from: IV-2d38dc15-e1f40753-002
A Reader SHALL work with their own entries only, and an Admin SHALL do everything a Reader does plus review everyone's entries and lock weeks.

#### Scenario: Reader scope

ID: CGNZ101-R-0024.01

- **GIVEN** a Reader
- **WHEN** they ask for entries
- **THEN** only their own are available to them

#### Scenario: Admin scope

ID: CGNZ101-R-0024.02

- **GIVEN** an Admin
- **WHEN** they review entries or lock a week
- **THEN** everyone's entries are available and the lock is accepted
