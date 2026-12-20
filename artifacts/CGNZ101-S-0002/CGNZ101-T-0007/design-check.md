---
ticket: CGNZ101-T-0007
mockups: [CGNZ101-MCK-9, CGNZ101-MCK-10, CGNZ101-MCK-11, CGNZ101-MCK-12, CGNZ101-MCK-13, CGNZ101-MCK-14]
---
# Design check

Tokens changed to match the mockups: none. `design/tokens.mui.json` already holds the mockup's primary #1E5AA8, error #C62828 / #8E0000 / #FDECEA, text, divider, surface, radius 8 and system font stack. The form's error alert background, label error colour and monospace figures are set from those tokens in the page.

Measured with `design-measure.mjs` against the acceptance-profile app (signed in as a Reader through the stand-in provider), the built page driven into each mockup's state: empty form; field errors after Save (24.5 hours, a future date, a 501-character note); save refused with the week locked (the 422 problem response stubbed in the browser). Output is in `design-check/`.

Differences left, common to every mockup below:
- Header and navigation (user avatar, "Priya Shah", the "Reader" pill, the Sign out button style, drawer label offsets, the mobile footer line): the mockup draws its own copy of the shell and shows a sample user. The approved site shell mockup decides the shell and AppShell is not this ticket's; the two mockups disagree on a shared part.
- Sample data: the mockup's date 2026-12-18, hours 7.5 and note text, "Saved as Priya Shah", and the note counter (58 / 500). The built form starts with today's date and empty fields, and the line beside Save reads "Saved under your sign-in" because the shell exposes no user name to the page.
- `ui-monospace` against `monospace`: the same system monospace face, named by the mockup through a platform alias.
- Page height: the mockup's app is a fixed-height viewport with an inner scroll; the built shell scrolls the page.

## CGNZ101-MCK-9 · Record a time entry, empty form (/record-time-entry, 1440)
![mockup](design-check/CGNZ101-MCK-9-mockup.png) ![built](design-check/CGNZ101-MCK-9-built.png)
![diff](design-check/CGNZ101-MCK-9-diff.png)
Measured: 1.6% of pixels differ, 17 differences (first run: 23).
Differences left: only the common ones above ("Sign out" colour and the "Time entries" box in the shell; sample data).

## CGNZ101-MCK-10 · Record a time entry, empty form (/record-time-entry, 390)
![mockup](design-check/CGNZ101-MCK-10-mockup.png) ![built](design-check/CGNZ101-MCK-10-built.png)
![diff](design-check/CGNZ101-MCK-10-diff.png)
Measured: 15.7% of pixels differ, 42 differences (first run: 50).
Differences left: the common ones above; the card sits 9 px lower and 23 px narrower than the mockup because the shell's content padding differs; the shell's own "Home" link and menu button.

## CGNZ101-MCK-11 · Field errors (/record-time-entry, 1440)
![mockup](design-check/CGNZ101-MCK-11-mockup.png) ![built](design-check/CGNZ101-MCK-11-built.png)
![diff](design-check/CGNZ101-MCK-11-diff.png)
Measured: 4.3% of pixels differ, 17 differences (first run: 34).
Differences left: the common ones above; the note text (mine is 501 "x" characters, the mockup's a paragraph); the note box position differs by 3 px.

## CGNZ101-MCK-12 · Field errors (/record-time-entry, 390)
![mockup](design-check/CGNZ101-MCK-12-mockup.png) ![built](design-check/CGNZ101-MCK-12-built.png)
![diff](design-check/CGNZ101-MCK-12-diff.png)
Measured: 13.4% of pixels differ, 48 differences (first run: 62).
Differences left: the common ones above; the Save button shows its hover colour in the screenshot because the script's click leaves the pointer on it.

## CGNZ101-MCK-13 · Save refused, week locked (/record-time-entry, 1440)
![mockup](design-check/CGNZ101-MCK-13-mockup.png) ![built](design-check/CGNZ101-MCK-13-built.png)
![diff](design-check/CGNZ101-MCK-13-diff.png)
Measured: 3.3% of pixels differ, 20 differences (first run: 26).
Differences left: the common ones above; the hours and note values the script typed (7.5 and the Q1 roadmap note) against the mockup's 6 and the quarter-end note (sample data).

## CGNZ101-MCK-14 · Save refused, week locked (/record-time-entry, 390)
![mockup](design-check/CGNZ101-MCK-14-mockup.png) ![built](design-check/CGNZ101-MCK-14-built.png)
![diff](design-check/CGNZ101-MCK-14-diff.png)
Measured: 11.6% of pixels differ, 50 differences (first run: 55).
Differences left: the common ones above; sample hours and note values as in MCK-13.
