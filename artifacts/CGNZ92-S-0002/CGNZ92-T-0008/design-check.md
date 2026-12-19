---
ticket: CGNZ92-T-0008
mockups: [CGNZ92-MCK-9, CGNZ92-MCK-10, CGNZ92-MCK-11, CGNZ92-MCK-12, CGNZ92-MCK-13, CGNZ92-MCK-14, CGNZ92-MCK-15, CGNZ92-MCK-16]
---
# Design check

Tokens changed: none. The mockups use the project's existing palette (primary #1E5AA8, text #1C2430, muted #5A6473, error #FDECEA/#8E0000, teal role chip #E0F2F1/#004D40), already in the theme; the error alert and the role chip take `error.light/dark` and `secondary.light/dark`. Measured with `design-measure.mjs` against the dev build with sign-in on (acceptance profile, a stand-in provider whose `/authorize` answers 204 so the screen stays; the failed state by making discovery answer 500; Account with a stored session of a Reader). Screenshots, diff and `.measure.json` of each are in `design-check/`.

## CGNZ92-MCK-9 · Sign-in guard (any route signed out, 1440)
Measured: 1.7% of pixels differ, 3 differences (first run: 14).
Differences left:
- "Sign in with Microsoft" missing, "Opening Microsoft sign-in…" only in built: the mockup is the screen before its click, the built screen is already in the mockup's own busy state, since the guard redirects at once (acceptance criterion: sent to sign in before content).
- "v1.0.0" missing: the build number in the mockup's footer is sample data; the app has no version source.

## CGNZ92-MCK-10 · Sign-in guard (390)
Measured: 9.2% of pixels differ, 4 differences (first run: 8).
Differences left:
- Same label and "v1.0.0" differences as MCK-9.
- Note paragraph 11px higher: the lead line wraps differently by font fallback (system-ui) at 390.

## CGNZ92-MCK-11 · Sign-in failed (1440)
Measured: 2.4% of pixels differ, 9 differences (first run: 11).
Differences left:
- The alert text: the built shows the provider's real error ("Failed to fetch" here) where the mockup has sample copy; the heading "Sign-in failed:" is the mockup's. The extra alert line height shifts the title, lead, button and note by 17-20px.
- "v1.0.0": as MCK-9.

## CGNZ92-MCK-12 · Sign-in failed (390)
Measured: 14.0% of pixels differ, 7 differences (first run: 9).
Differences left:
- Same as MCK-11; the mockup's two-line sample message is taller than the real one-line error, so the button and note sit about 65px higher.

## CGNZ92-MCK-13 · Account (/account, 1440)
Measured: 3.8% of pixels differ, 39 differences (first run: 43).
Differences left (not reasons the skill accepts, named for the reviewer): the left navigation's identity block (avatar, name, role, Sign out icon), the avatar in the identity card, the copy-ID button and its toast are NOT built; the header shows name, role chip and a text Sign out button instead. The name shown is the token's `name` (sample "Priya Menon" is data). "v1.0.0" is sample data. Monospace font is `ui-monospace` in both; the measure tool flags it as not loaded because it is a system font.

## CGNZ92-MCK-14 · Account (390)
Measured: 11.5% of pixels differ, 45 differences.
Differences left: as MCK-13, plus the mobile drawer navigation is the existing site shell's, not this mockup's.

## CGNZ92-MCK-15 · Not allowed, Reader opens Everyone's entries (/review/all, 1440)
Measured: 3.5% of pixels differ, 25 differences.
Differences left:
- "Priya Menon", the account id and the request reference "req-4b81e0c2a7f3": sample data (the built page names the signed-in person; the reference is not shown, as the page does not make a refused call itself).
- "Back to Home" missing: not in the acceptance criteria; the mockup's single action "Check your role" is built.
- Header identity block, avatar and left-navigation identity block: as MCK-13 (not built; the header shows name and role chip).
- "v1.0.0": sample data.

## CGNZ92-MCK-16 · Not allowed (390)
Measured: 13.4% of pixels differ, 31 differences.
Differences left: as MCK-15; the mobile drawer is the shared shell's.
