## 1. Sign-in

- [ ] 1.1 Configure the Spring Security resource server for Microsoft Entra ID and map the roles claim to Admin and Reader authorities
- [ ] 1.2 Require authentication on every request except the health endpoints
- [ ] 1.3 Wrap frontend pages in RequireSignIn using react-oidc-context

## 2. Role enforcement

- [ ] 2.1 Refuse Admin-only actions to a Reader with 403 on the server
- [ ] 2.2 Scope entry queries to the caller's own entries unless an Admin asks for everyone's
- [ ] 2.3 Show Admin-only controls in the page only to an Admin

## 3. Health

- [ ] 3.1 Expose a public health endpoint reporting application and database status

## 4. Tests

- [ ] 4.1 Add AdminSignInTest and ReaderSignInTest with TestIssuer tokens, an anonymous 401 test and a health test
