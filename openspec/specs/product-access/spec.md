# product-access Specification

## Purpose

TBD - created by archiving change cgnz92-i-0002-product-access-sign-in-rol. Update Purpose after archive.

## Requirements

### Requirement: Sign-in required

ID: CGNZ92-R-0001
Recovered from: IV-0b5134e1-07cc2bb8-001
The application SHALL require a signed-in user for every page and API call; there is no anonymous access.

#### Scenario: Anonymous API call

ID: CGNZ92-R-0001.01

- **GIVEN** a request with no access token
- **WHEN** it calls an entries API
- **THEN** the server answers 401

#### Scenario: Anonymous page visit

ID: CGNZ92-R-0001.02

- **GIVEN** a visitor who is not signed in
- **WHEN** they open a page
- **THEN** they are sent to sign in before any content is shown

### Requirement: Admin-only actions refused to a Reader

ID: CGNZ92-R-0002
Recovered from: IV-0b5134e1-07cc2bb8-002
The server SHALL refuse Admin-only actions (Everyone's entries, week lock) to a Reader with HTTP 403, in addition to hiding them in the page.

#### Scenario: Reader asks for everyone's entries

ID: CGNZ92-R-0002.01

- **GIVEN** a signed-in Reader
- **WHEN** they call the everyone's-entries API directly
- **THEN** the server answers 403

#### Scenario: Reader locks a week

ID: CGNZ92-R-0002.02

- **GIVEN** a signed-in Reader
- **WHEN** they call the week lock API
- **THEN** the server answers 403 and no week is locked

### Requirement: Health endpoint

ID: CGNZ92-R-0003
Recovered from: IV-0b5134e1-07cc2bb8-003
The application SHALL expose a health endpoint, reachable without sign-in, that reports application and database status.

#### Scenario: Health without sign-in

ID: CGNZ92-R-0003.01

- **GIVEN** a request with no access token
- **WHEN** it calls the health endpoint
- **THEN** the status of the application and of the database is returned

### Requirement: Sign-in through Microsoft Entra ID

ID: CGNZ92-R-0009
Recovered from: IV-0b5134e1-55d71e27-001
The application SHALL sign users in through Microsoft Entra ID (OpenID Connect, tenant 01db967d-fdb3-4a44-a78f-f39d17a86045) and take the Admin and Reader roles from the roles claim.

#### Scenario: Role taken from the claim

ID: CGNZ92-R-0009.01

- **GIVEN** a valid token from the tenant whose roles claim holds Admin
- **WHEN** the user calls the application
- **THEN** the user is treated as an Admin

#### Scenario: Token from another tenant

ID: CGNZ92-R-0009.02

- **GIVEN** a token issued by a different tenant
- **WHEN** it is presented to the application
- **THEN** the server answers 401

### Requirement: Own entries for a Reader, everything for an Admin

ID: CGNZ92-R-0010
Recovered from: IV-0b5134e1-83229763-001
A Reader SHALL record and review only their own entries; an Admin SHALL be able to do the same and also view everyone's entries and lock a week.

#### Scenario: Reader reviews entries

ID: CGNZ92-R-0010.01

- **GIVEN** entries of several users
- **WHEN** a Reader reviews entries
- **THEN** only the Reader's own entries are returned

#### Scenario: Admin views everyone's entries

ID: CGNZ92-R-0010.02

- **GIVEN** entries of several users
- **WHEN** an Admin chooses Everyone's entries
- **THEN** the entries of all users are returned

#### Scenario: Admin locks a week

ID: CGNZ92-R-0010.03

- **GIVEN** a signed-in Admin
- **WHEN** they lock a week
- **THEN** the lock is accepted
