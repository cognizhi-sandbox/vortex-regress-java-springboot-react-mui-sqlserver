# review-entries Specification

## Purpose

TBD - created by archiving change cgnz101-i-0003-review-entries. Update Purpose after archive.

## Requirements

### Requirement: Own entries table

ID: CGNZ101-R-0003
Recovered from: IV-2d38dc15-66a19a3e-001
The user SHALL see their own entries, newest first, in a table they can sort.

#### Scenario: Default order

ID: CGNZ101-R-0003.01

- **GIVEN** a user with entries on three dates
- **WHEN** the user opens the page
- **THEN** only their entries are listed, newest date first

#### Scenario: User sorts

ID: CGNZ101-R-0003.02

- **GIVEN** the table is shown
- **WHEN** the user sorts by hours
- **THEN** the rows are reordered by hours

### Requirement: Everyone's entries for an Admin

ID: CGNZ101-R-0004
Recovered from: IV-2d38dc15-66a19a3e-002
An Admin SHALL be able to switch the table to everyone's entries with a control labelled Everyone's entries, the chart SHALL then sum across users, and the table SHALL show the owner's name in an extra column.

#### Scenario: Admin switches

ID: CGNZ101-R-0004.01

- **GIVEN** an Admin on the page
- **WHEN** the Admin turns on Everyone's entries
- **THEN** the table lists all users' entries with an owner name column and the chart sums hours across users

### Requirement: Holiday marks on the chart

ID: CGNZ101-R-0005
Recovered from: IV-2d38dc15-66a19a3e-003
The chart SHALL mark the public holidays of the user's country, read from the Holidays service through its published contract (GET /api/v3/PublicHolidays/{year}/{countryCode}).

#### Scenario: Holiday in range

ID: CGNZ101-R-0005.01

- **GIVEN** the Holidays service lists a holiday on a date within the chart
- **WHEN** the chart is shown
- **THEN** that date is marked as a public holiday

### Requirement: User's country

ID: CGNZ101-R-0006
Recovered from: IV-2d38dc15-66a19a3e-004
The user's country SHALL come from the sign-in country claim, and a configured default country SHALL be used when the claim is missing.

#### Scenario: Claim present

ID: CGNZ101-R-0006.01

- **GIVEN** a token with a country claim
- **WHEN** holidays are requested
- **THEN** the claim's country code is used

#### Scenario: Claim missing

ID: CGNZ101-R-0006.02

- **GIVEN** a token without a country claim
- **WHEN** holidays are requested
- **THEN** the configured default country code is used

### Requirement: Chart without the Holidays service

ID: CGNZ101-R-0007
Recovered from: IV-2d38dc15-66a19a3e-005
If the Holidays service is unavailable, the chart SHALL still be shown without holiday marks.

#### Scenario: Service down

ID: CGNZ101-R-0007.01

- **GIVEN** the Holidays service fails or times out
- **WHEN** the chart is shown
- **THEN** the daily totals are drawn with no holiday marks and no error page

### Requirement: Admin locks a week

ID: CGNZ101-R-0008
Recovered from: IV-2d38dc15-66a19a3e-006
Only an Admin SHALL be able to lock a week, a week SHALL run Monday to Sunday, and the lock SHALL be done by a stored procedure in the database that the application calls.

#### Scenario: Admin locks

ID: CGNZ101-R-0008.01

- **GIVEN** an Admin and a date on a Wednesday
- **WHEN** the Admin locks that week
- **THEN** the stored procedure locks the week from its Monday to its Sunday

#### Scenario: Reader refused

ID: CGNZ101-R-0008.02

- **GIVEN** a Reader
- **WHEN** the Reader asks to lock a week
- **THEN** the server refuses the request

### Requirement: A lock is final

ID: CGNZ101-R-0009
Recovered from: IV-2d38dc15-66a19a3e-007
A locked week MUST be final: there SHALL be no way to unlock it.

#### Scenario: No unlock

ID: CGNZ101-R-0009.01

- **GIVEN** a locked week
- **WHEN** anyone looks for a way to unlock it
- **THEN** no endpoint, procedure or control exists to do so

### Requirement: Daily totals from a database view

ID: CGNZ101-R-0016
Recovered from: IV-2d38dc15-96854d07-003
The page SHALL show a chart of total hours per day, and the totals MUST come from a database view giving total hours per user per day.

#### Scenario: Chart totals

ID: CGNZ101-R-0016.01

- **GIVEN** a user with 3 and 4 hours on one date
- **WHEN** the chart is shown
- **THEN** that day shows 7 hours, read from the view

### Requirement: Week lock record

ID: CGNZ101-R-0017
Recovered from: IV-2d38dc15-96854d07-004
The stored procedure SHALL record each locked week with its start Monday, who locked it and when, and from then on no entry dated in that week SHALL be added or changed.

#### Scenario: Lock recorded

ID: CGNZ101-R-0017.01

- **GIVEN** an Admin locks a week
- **WHEN** the procedure completes
- **THEN** a row holds the week's Monday, the Admin and the time

#### Scenario: Save into a locked week

ID: CGNZ101-R-0017.02

- **GIVEN** a locked week
- **WHEN** an entry dated in it is added or changed
- **THEN** the save is refused

### Requirement: Reader sees only own entries

ID: CGNZ101-R-0025
Recovered from: IV-2d38dc15-e1f40753-003
A Reader MUST NOT be offered the Everyone's entries control and MUST NOT be able to read other users' entries.

#### Scenario: Control hidden

ID: CGNZ101-R-0025.01

- **GIVEN** a Reader on the page
- **WHEN** the page is shown
- **THEN** no Everyone's entries control appears

#### Scenario: Server refuses

ID: CGNZ101-R-0025.02

- **GIVEN** a Reader
- **WHEN** the Reader requests everyone's entries from the API
- **THEN** the server answers 403
