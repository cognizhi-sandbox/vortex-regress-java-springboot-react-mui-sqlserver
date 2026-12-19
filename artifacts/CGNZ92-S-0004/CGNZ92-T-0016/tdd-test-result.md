---
ticket: CGNZ92-T-0016
---
# TDD result

## Test cases
All 28 linked cases have a test citing their key in `backend/.../timeentry/ReviewEntriesTest.java` (server) and, for C-0010 to C-0015, C-0018 and C-0046, in `frontend/src/pages/ReviewPage.test.tsx`. C-0016 and C-0017 check the Holidays request path (NL from the claim, BE as the setting default).

## Red run
Valid red run `f719af2f-77f5-49fd-9b1d-570e9570bc70`: 20 cases failed on assertions; C-0022, C-0023, C-0025, C-0026 and C-0029 to C-0032 already passed (behaviour from the previous capability).

## Green run
See the green run id in the ticket comment.

## Notes
A first red run was invalid because C-0023 had one passing and one failing test; the browser test no longer cites it.
