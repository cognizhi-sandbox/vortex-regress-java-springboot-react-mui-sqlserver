# Answer 5: Product access: sign-in, roles and health

**Question.** Product access covers sign-in, roles and health. Is this right: every page and API call needs a signed-in user; the Admin and Reader roles come from the identity provider's roles claim; a Reader is refused Admin-only actions (Everyone's entries, week lock) on the server as well as hidden in the page; and the application exposes a health endpoint?

**Answer.** Yes. All pages and APIs require sign-in. Roles Admin and Reader come from the roles claim. The server refuses Admin-only actions to a Reader (HTTP 403), not only the page. A health endpoint reports application and database status without sign-in.

**Answered by.** the autopilot policy (no person read it)

## Facts

- access.sign_in_required: all pages and APIs
- access.roles_claim: roles
- access.reader.admin_actions: refused with 403
- health.endpoint: reports application and database status, no sign-in

## Statements it records

- Every page and API call requires a signed-in user.
- The user's role (Admin or Reader) is read from the roles claim of the sign-in token.
- The server refuses Everyone's entries and week lock to a Reader.
- The application exposes a health endpoint that reports application and database status.
