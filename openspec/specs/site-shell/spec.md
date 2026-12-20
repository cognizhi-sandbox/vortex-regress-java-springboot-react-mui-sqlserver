# site-shell Specification

## Purpose

TBD - created by archiving change cgnz101-i-0001-bootstrap-landing-page-an. Update Purpose after archive.

## Requirements

### Requirement: Landing page

ID: CGNZ101-R-0026

The application SHALL serve a landing page at its root route that introduces the product and links to every primary area.

#### Scenario: A user opens the root route

ID: CGNZ101-R-0026.01

- **WHEN** a user opens the application's root URL
- **THEN** the landing page is shown
- **AND** it links to every primary area of the application

### Requirement: Global navigation

ID: CGNZ101-R-0027

The application SHALL render one global navigation on every page, with an entry for each primary area and a link back to the landing page.

#### Scenario: Navigation is present on every page

ID: CGNZ101-R-0027.01

- **WHEN** a user opens any page
- **THEN** the global navigation is shown
- **AND** it includes a link back to the landing page

### Requirement: Shared page layout

ID: CGNZ101-R-0028

The application SHALL render every page inside one shared layout with a common header and footer.

#### Scenario: A page renders inside the shell

ID: CGNZ101-R-0028.01

- **WHEN** a user opens any page
- **THEN** the page content renders inside the shared header, navigation and footer

### Requirement: Shared state frames

ID: CGNZ101-R-0029

The application SHALL provide shared empty, error and loading frames that every page reuses.

#### Scenario: A page has nothing to show

ID: CGNZ101-R-0029.01

- **WHEN** a page has no data to display
- **THEN** it renders the shared empty frame

#### Scenario: A page fails to load

ID: CGNZ101-R-0029.02

- **WHEN** a page's data cannot be loaded
- **THEN** it renders the shared error frame with a way to retry
