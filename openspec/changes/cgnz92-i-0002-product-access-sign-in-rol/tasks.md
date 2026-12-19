## 1. Sign-in

- [ ] 1.1 Configure the Spring Security resource server for Microsoft Entra ID and map the roles claim to Admin and Reader authorities (CGNZ92-T-0008; Sign-in through Microsoft Entra ID)
- [ ] 1.2 Require authentication on every request except the health endpoints (CGNZ92-T-0008; Sign-in required)
- [ ] 1.3 Wrap frontend pages in RequireSignIn using react-oidc-context (CGNZ92-T-0008; Sign-in required)

## 2. Role enforcement

- [ ] 2.1 Refuse Admin-only actions to a Reader with 403 on the server (CGNZ92-T-0008; Admin-only actions refused to a Reader)
- [ ] 2.2 Scope entry queries to the caller's own entries unless an Admin asks for everyone's (CGNZ92-T-0008; Own entries for a Reader, everything for an Admin)
- [ ] 2.3 Show Admin-only controls in the page only to an Admin (CGNZ92-T-0008; Admin-only actions refused to a Reader)

## 3. Health

- [ ] 3.1 Expose a public health endpoint reporting application and database status (CGNZ92-T-0008; Health endpoint)

## 4. Tests

- [ ] 4.1 Add AdminSignInTest and ReaderSignInTest with TestIssuer tokens, an anonymous 401 test and a health test (CGNZ92-T-0008; Sign-in required, Admin-only actions refused to a Reader, Health endpoint, Sign-in through Microsoft Entra ID)
