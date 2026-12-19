# review-entries Specification

## Purpose

TBD - created by archiving change cgnz92-i-0004-review-entries. Update Purpose after archive.

## Requirements

### Requirement: Locked week blocks changes

ID: CGNZ92-R-0014
Recovered from: IV-0b5134e1-8f6923d4-004
Once a week is locked, no entry dated in that week SHALL be added or changed.

#### Scenario: Adding to a locked week

ID: CGNZ92-R-0014.01

- **GIVEN** a locked week
- **WHEN** an entry dated in it is added
- **THEN** the server refuses it

#### Scenario: Changing in a locked week

ID: CGNZ92-R-0014.02

- **GIVEN** a locked week with an entry
- **WHEN** the entry is changed
- **THEN** the server refuses it

### Requirement: Repeated lock has no effect

ID: CGNZ92-R-0015
Recovered from: IV-0b5134e1-8f6923d4-005
Locking an already locked week SHALL have no effect.

#### Scenario: Lock twice

ID: CGNZ92-R-0015.01

- **GIVEN** a locked week
- **WHEN** an Admin locks it again
- **THEN** no error is raised and the locked weeks are unchanged

### Requirement: Own entries table

ID: CGNZ92-R-0016
Recovered from: IV-0b5134e1-93b0394f-001
The review page SHALL show the user's own entries newest first in a table the user can sort.

#### Scenario: Default order

ID: CGNZ92-R-0016.01

- **GIVEN** a user with entries on three dates
- **WHEN** the page loads
- **THEN** the newest is first

#### Scenario: Sorting

ID: CGNZ92-R-0016.02

- **GIVEN** the table is shown
- **WHEN** the user sorts by hours
- **THEN** rows are ordered by hours

### Requirement: Daily totals chart

ID: CGNZ92-R-0017
Recovered from: IV-0b5134e1-93b0394f-002
The review page SHALL show a chart of total hours per day, summing several entries of the same day, with the totals read from a database view.

#### Scenario: Two entries one day

ID: CGNZ92-R-0017.01

- **GIVEN** entries of 2 and 3 hours on one date
- **WHEN** the chart is shown
- **THEN** that day shows 5 hours from the view

### Requirement: Everyone's entries control

ID: CGNZ92-R-0018
Recovered from: IV-0b5134e1-93b0394f-003
An Admin SHALL be able to switch the table to everyone's entries with a control labelled Everyone's entries; a Reader SHALL NOT be offered it.

#### Scenario: Admin switches

ID: CGNZ92-R-0018.01

- **GIVEN** an Admin on the review page
- **WHEN** they use Everyone's entries
- **THEN** the table lists all users' entries

#### Scenario: Reader not offered

ID: CGNZ92-R-0018.02

- **GIVEN** a Reader on the review page
- **WHEN** the page is shown
- **THEN** there is no Everyone's entries control and the API refuses the request

### Requirement: Holiday marks

ID: CGNZ92-R-0019
Recovered from: IV-0b5134e1-93b0394f-004
The chart SHALL mark the public holidays of the user's country, read from the Holidays service v3 (GET /api/v3/PublicHolidays/{year}/{countryCode}).

#### Scenario: Holiday in range

ID: CGNZ92-R-0019.01

- **GIVEN** the service returns a holiday in the shown period
- **WHEN** the chart is shown
- **THEN** that date is marked

### Requirement: User country

ID: CGNZ92-R-0020
Recovered from: IV-0b5134e1-93b0394f-005
The user's country SHALL be the country code in the signed-in user's profile claim, falling back to a product-setting default when the claim is missing.

#### Scenario: Claim present

ID: CGNZ92-R-0020.01

- **GIVEN** a profile claim with country code NL
- **WHEN** holidays are requested
- **THEN** the request uses NL

#### Scenario: Claim missing

ID: CGNZ92-R-0020.02

- **GIVEN** a profile without a country claim
- **WHEN** holidays are requested
- **THEN** the product-setting default is used

### Requirement: Holidays unavailable

ID: CGNZ92-R-0021
Recovered from: IV-0b5134e1-93b0394f-006
If the Holidays service is unavailable, the chart SHALL still show hours without holiday marks and show a short notice.

#### Scenario: Service down

ID: CGNZ92-R-0021.01

- **GIVEN** the Holidays service fails
- **WHEN** the chart is shown
- **THEN** hours are shown without marks and a short notice appears

### Requirement: Admin week lock

ID: CGNZ92-R-0022
Recovered from: IV-0b5134e1-93b0394f-007
An Admin SHALL be able to lock a Monday-to-Sunday week through a stored procedure that the application calls, recording the week's Monday date in a locked-weeks table.

#### Scenario: Admin locks

ID: CGNZ92-R-0022.01

- **GIVEN** an Admin and a date on a Wednesday
- **WHEN** the Admin locks that week
- **THEN** the stored procedure records that week's Monday in the locked-weeks table

#### Scenario: Reader cannot lock

ID: CGNZ92-R-0022.02

- **GIVEN** a Reader
- **WHEN** they try to lock a week
- **THEN** the request is refused

### Requirement: Own entries load time

ID: CGNZ92-R-0026
Recovered from: IV-0b5134e1-a2cb83f5-004
Loading a user's own entries on the review page SHALL follow the same one-second budget as saving.

#### Scenario: Load within a second

ID: CGNZ92-R-0026.01

- **GIVEN** a user with entries
- **WHEN** the own entries are loaded
- **THEN** the server answers within one second
