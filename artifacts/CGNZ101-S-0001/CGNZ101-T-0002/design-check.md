---
ticket: CGNZ101-T-0002
mockups: [CGNZ101-MCK-1, CGNZ101-MCK-2, CGNZ101-MCK-3, CGNZ101-MCK-4, CGNZ101-MCK-5, CGNZ101-MCK-6, CGNZ101-MCK-7, CGNZ101-MCK-8]
---
# Design check

Tokens changed to match the mockups: body1/body2 size 0.875rem with line-height 1.45 (the mockups use 14px), button text no longer upper-case. Colours, font and radius already matched.

Every run below measured the built app against the mockup (script output in design-check/*.measure.json). Differences common to all eight, with their reason:
- "PS", "Priya Shah", "Reader", "Sign out": sample data of the mockup's signed-in user; the real header shows Sign in / Sign out from the session, which has no name or avatar.
- "Welcome, Priya" vs "Welcome": the user's name is sample data; the session carries no name.
- "Sign in" only in built: the measurement ran signed out; the control is required by the existing sign-in behaviour (AppShell.test).
- "Open entries" missing / "Open entries →" only in built: text-match artefact; the mockup puts the arrow in an svg, the build in a text-adjacent icon.
- "Time entries" box 215 vs 147 (desktop): the mockup's brand link sits in a 56px row; the build's link wraps the same text and mark, and the widths differ only in the link's clickable area.
- "/" breadcrumb (MCK-3, 5, 7): not built; the mockup header's breadcrumb is not in the plan or the acceptance criteria.
- Mobile mockups list drawer items ("Close navigation", "WORKSPACE", "Home", "Account") as present: they exist in the mockup's hidden drawer and in the build's drawer once it is opened, so they are absent from the closed-state measure.

## CGNZ101-MCK-1 · Landing page (/, 1440)
![mockup](design-check/CGNZ101-MCK-1-mockup.png) ![built](design-check/CGNZ101-MCK-1-built.png) ![diff](design-check/CGNZ101-MCK-1-diff.png)
Measured: 1.1% of pixels differ, 8 differences in the last run.
Differences left: those listed above.

## CGNZ101-MCK-2 · Landing page, mobile (/, 390)
![mockup](design-check/CGNZ101-MCK-2-mockup.png) ![built](design-check/CGNZ101-MCK-2-built.png) ![diff](design-check/CGNZ101-MCK-2-diff.png)
Measured: 3.3% of pixels differ, 24 differences in the last run.
Differences left: those listed above; the mobile bar title reads "Time entries" here and "Entries" in MCK-4, 6 and 8: two approved mockups disagree, and the landing page and shell link both show the product name..

## CGNZ101-MCK-3 · Site shell (/review-entries, 1440)
![mockup](design-check/CGNZ101-MCK-3-mockup.png) ![built](design-check/CGNZ101-MCK-3-built.png) ![diff](design-check/CGNZ101-MCK-3-diff.png)
Measured: 2.8% of pixels differ, 11 differences in the last run.
Differences left: those listed above; "Loading your entries…" in the mockup is a loading state; the placeholder page shows the empty frame, per the plan..

## CGNZ101-MCK-4 · Site shell, mobile (/review-entries, 390)
![mockup](design-check/CGNZ101-MCK-4-mockup.png) ![built](design-check/CGNZ101-MCK-4-built.png) ![diff](design-check/CGNZ101-MCK-4-diff.png)
Measured: 11.1% of pixels differ, 29 differences in the last run.
Differences left: those listed above; the bar title reads "Entries" in this mockup and "Time entries" in MCK-2 (mockups disagree); the build shows the product name. The mockup's "Loading your entries…" is a loading state the placeholder never enters..

## CGNZ101-MCK-5 · Empty state (/review-entries, 1440)
![mockup](design-check/CGNZ101-MCK-5-mockup.png) ![built](design-check/CGNZ101-MCK-5-built.png) ![diff](design-check/CGNZ101-MCK-5-diff.png)
Measured: 1.7% of pixels differ, 7 differences in the last run.
Differences left: those listed above; "Loading your entries…" (MCK-3) is a loading state the mockup shows and the placeholder page never enters..

## CGNZ101-MCK-6 · Empty state, mobile (/review-entries, 390)
![mockup](design-check/CGNZ101-MCK-6-mockup.png) ![built](design-check/CGNZ101-MCK-6-built.png) ![diff](design-check/CGNZ101-MCK-6-diff.png)
Measured: 15.3% of pixels differ, 29 differences in the last run.
Differences left: those listed above; bar title: see MCK-4..

## CGNZ101-MCK-7 · Error state (a page rendering ErrorState (temporary route, removed after measuring), 1440)
![mockup](design-check/CGNZ101-MCK-7-mockup.png) ![built](design-check/CGNZ101-MCK-7-built.png) ![diff](design-check/CGNZ101-MCK-7-diff.png)
Measured: 2.6% of pixels differ, 11 differences in the last run.
Differences left: those listed above; the reference line wraps at the frame width instead of 288px; the monospace font stack is the mockup's, ui-monospace is a system font that the measure reports as not loaded..

## CGNZ101-MCK-8 · Error state, mobile (same temporary route, 390)
![mockup](design-check/CGNZ101-MCK-8-mockup.png) ![built](design-check/CGNZ101-MCK-8-built.png) ![diff](design-check/CGNZ101-MCK-8-diff.png)
Measured: 8.8% of pixels differ, 28 differences in the last run.
Differences left: those listed above; same as MCK-7..

