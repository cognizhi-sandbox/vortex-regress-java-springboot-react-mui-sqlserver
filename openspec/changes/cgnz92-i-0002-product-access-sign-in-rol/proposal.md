## Why

Time entries holds hours that belong to individual people, so the owner decided that nobody uses it anonymously. Every page and API call needs a signed-in user. There are two roles: a Reader works with their own entries only, and an Admin also reviews everyone's entries and locks weeks. The server must enforce this, not only the page. The application also reports its health.

## What Changes

- Sign-in through Microsoft Entra ID (OpenID Connect, tenant 01db967d-fdb3-4a44-a78f-f39d17a86045); Admin and Reader roles are read from the `roles` claim.
- Every page and API call requires sign-in, except the health endpoint.
- Admin-only actions (Everyone's entries, week lock) are refused to a Reader with HTTP 403, and hidden in the page.
- A Reader's access is limited to their own entries; an Admin has the same plus everyone's entries and week lock.
- A health endpoint reports application and database status without sign-in.

## Impact

Affects the backend security configuration, the frontend sign-in wrapper, and every later feature that reads or changes entries.
