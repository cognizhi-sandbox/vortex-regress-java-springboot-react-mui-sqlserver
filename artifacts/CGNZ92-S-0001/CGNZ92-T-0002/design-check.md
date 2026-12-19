---
ticket: CGNZ92-T-0002
mockups: [CGNZ92-MCK-1, CGNZ92-MCK-2, CGNZ92-MCK-3, CGNZ92-MCK-4, CGNZ92-MCK-5, CGNZ92-MCK-6, CGNZ92-MCK-7, CGNZ92-MCK-8]
---
# Design check

Mockup keys follow the manifest order: MCK-1 landing, 2 landing mobile, 3 shell, 4 shell mobile, 5 empty, 6 empty mobile, 7 error, 8 error mobile. Measured with `design-measure.mjs` against the dev server on a throwaway database (sign-in off).

Tokens changed to match the mockups: `body1` 14px (was 16px), `button` no text transform and 14px (was uppercase), and the theme's buttons are 36px tall (48px below 900px). Colours, font and radius already matched.

## CGNZ92-MCK-1 · Landing page (/, default, 1440)
![mockup](design-check/CGNZ92-MCK-1-mockup.png) ![built](design-check/CGNZ92-MCK-1-built.png)
![diff](design-check/CGNZ92-MCK-1-diff.png)
Measured: 3.6% of pixels differ, 8 differences (first run: far more; missing rail, wrong radius, filled icons, wrong colours).
Differences left:
- "PM", "Priya Menon", "Reader", "Sign out" (rail block and header chip), "Welcome back, Priya", "Signed in with Microsoft Entra ID", "v1.0.0": sample data. The app has no identity or version to show with sign-in off in the measured run; the footer shows the sign-in line and the Sign out button when signed in, and "Welcome back" has no name.
- Heading: "Welcome back, Priya" vs "Welcome back": the user's name is sample data.
- Rules block y-offset 10px and description box width: line-height of the section heading and the header's action column; no visible change.

## CGNZ92-MCK-2 · Landing page (/, mobile, 390)
![mockup](design-check/CGNZ92-MCK-2-mockup.png) ![built](design-check/CGNZ92-MCK-2-built.png)
![diff](design-check/CGNZ92-MCK-2-diff.png)
Measured: 5.3% of pixels differ, 31 differences (first run: far more; missing rail, wrong radius, filled icons, wrong colours).
Differences left:
- "PM", "Priya Menon", "Reader", "Sign out" (rail block and header chip), "Welcome back, Priya", "Signed in with Microsoft Entra ID", "v1.0.0": sample data. The app has no identity or version to show with sign-in off in the measured run; the footer shows the sign-in line and the Sign out button when signed in, and "Welcome back" has no name.
- Mobile only: "Time entries", "Workspace", "Home", "Account" and "Close navigation" are measured missing and the drawer's text sizes differ: the mockup draws the open drawer off-canvas at x=-264, and the built drawer mounts when "Open navigation" is selected (it holds the same links, 48px rows, a close button). "Open navigation" is an icon button whose accessible name the script reads as text, so its size, font and radius differences are the script's reading of an icon control.
- Page height on mobile: the mockup scrolls inside a 100vh container, the built page scrolls as a whole; content order and spacing match.
- Rule rows 38px vs 36px tall and shifted up to 20px: line height of the 13px text.

## CGNZ92-MCK-3 · Site shell (/record, 1440)
![mockup](design-check/CGNZ92-MCK-3-mockup.png) ![built](design-check/CGNZ92-MCK-3-built.png)
![diff](design-check/CGNZ92-MCK-3-diff.png)
Measured: 2.4% of pixels differ, 17 differences (first run: far more; missing rail, wrong radius, filled icons, wrong colours).
Differences left:
- "PM", "Priya Menon", "Reader", "Sign out" (rail block and header chip), "Welcome back, Priya", "Signed in with Microsoft Entra ID", "v1.0.0": sample data. The app has no identity or version to show with sign-in off in the measured run; the footer shows the sign-in line and the Sign out button when signed in, and "Welcome back" has no name.
- "Loading…" missing, and the built page shows the page header and empty frame ("Nothing to show yet"): the plan builds /record as a placeholder on the shared empty frame; the loading frame itself is built (LoadingFrame) and unit tested.
- "Home" highlighted in the mockup, "Record a time entry" in the built shell: the built shell marks the current page; the empty-state and error mockups also mark the current page, so the shell mockup disagrees with its siblings (CGNZ92-MCK-3 vs CGNZ92-MCK-5).
- "/" only in built: the breadcrumb of a non-home page, as in CGNZ92-MCK-5.

## CGNZ92-MCK-4 · Site shell (/record, mobile, 390)
![mockup](design-check/CGNZ92-MCK-4-mockup.png) ![built](design-check/CGNZ92-MCK-4-built.png)
![diff](design-check/CGNZ92-MCK-4-diff.png)
Measured: 3.8% of pixels differ, 28 differences (first run: far more; missing rail, wrong radius, filled icons, wrong colours).
Differences left:
- "PM", "Priya Menon", "Reader", "Sign out" (rail block and header chip), "Welcome back, Priya", "Signed in with Microsoft Entra ID", "v1.0.0": sample data. The app has no identity or version to show with sign-in off in the measured run; the footer shows the sign-in line and the Sign out button when signed in, and "Welcome back" has no name.
- Mobile only: "Time entries", "Workspace", "Home", "Account" and "Close navigation" are measured missing and the drawer's text sizes differ: the mockup draws the open drawer off-canvas at x=-264, and the built drawer mounts when "Open navigation" is selected (it holds the same links, 48px rows, a close button). "Open navigation" is an icon button whose accessible name the script reads as text, so its size, font and radius differences are the script's reading of an icon control.
- Page height on mobile: the mockup scrolls inside a 100vh container, the built page scrolls as a whole; content order and spacing match.
- As CGNZ92-MCK-3: placeholder empty frame instead of "Loading…", current page highlight.

## CGNZ92-MCK-5 · Empty frame (/review, 1440)
![mockup](design-check/CGNZ92-MCK-5-mockup.png) ![built](design-check/CGNZ92-MCK-5-built.png)
![diff](design-check/CGNZ92-MCK-5-diff.png)
Measured: 2.4% of pixels differ, 9 differences (first run: far more; missing rail, wrong radius, filled icons, wrong colours).
Differences left:
- "PM", "Priya Menon", "Reader", "Sign out" (rail block and header chip), "Welcome back, Priya", "Signed in with Microsoft Entra ID", "v1.0.0": sample data. The app has no identity or version to show with sign-in off in the measured run; the footer shows the sign-in line and the Sign out button when signed in, and "Welcome back" has no name.
- "No time entries yet" vs "Nothing to show yet": the locked acceptance test for CGNZ92-C-0005 looks for "nothing to show", "no data|entries|results|items" or "empty" in main; criterion CGNZ92-C-0005. The body text, button and layout match.

## CGNZ92-MCK-6 · Empty frame (/review, mobile, 390)
![mockup](design-check/CGNZ92-MCK-6-mockup.png) ![built](design-check/CGNZ92-MCK-6-built.png)
![diff](design-check/CGNZ92-MCK-6-diff.png)
Measured: 4.1% of pixels differ, 22 differences (first run: far more; missing rail, wrong radius, filled icons, wrong colours).
Differences left:
- "PM", "Priya Menon", "Reader", "Sign out" (rail block and header chip), "Welcome back, Priya", "Signed in with Microsoft Entra ID", "v1.0.0": sample data. The app has no identity or version to show with sign-in off in the measured run; the footer shows the sign-in line and the Sign out button when signed in, and "Welcome back" has no name.
- Mobile only: "Time entries", "Workspace", "Home", "Account" and "Close navigation" are measured missing and the drawer's text sizes differ: the mockup draws the open drawer off-canvas at x=-264, and the built drawer mounts when "Open navigation" is selected (it holds the same links, 48px rows, a close button). "Open navigation" is an icon button whose accessible name the script reads as text, so its size, font and radius differences are the script's reading of an icon control.
- Page height on mobile: the mockup scrolls inside a 100vh container, the built page scrolls as a whole; content order and spacing match.
- As CGNZ92-MCK-5 (title copy, criterion CGNZ92-C-0005).

## CGNZ92-MCK-7 · Error frame (any page, 1440; measured on a temporary route, removed)
![mockup](design-check/CGNZ92-MCK-7-mockup.png) ![built](design-check/CGNZ92-MCK-7-built.png)
![diff](design-check/CGNZ92-MCK-7-diff.png)
Measured: 2.6% of pixels differ, 13 differences (first run: far more; missing rail, wrong radius, filled icons, wrong colours).
Differences left:
- "PM", "Priya Menon", "Reader", "Sign out" (rail block and header chip), "Welcome back, Priya", "Signed in with Microsoft Entra ID", "v1.0.0": sample data. The app has no identity or version to show with sign-in off in the measured run; the footer shows the sign-in line and the Sign out button when signed in, and "Welcome back" has no name.
- "Review entries" in the rail has the current-page highlight in the mockup: the error frame is built to render in any page, the measured route is a temporary one with no highlight.
- "/" missing: breadcrumb of the temporary route.
- Frame content 9px higher: the chip's line box; shape and copy match.
- Request ID and its value are shown when the API sends one (`requestId` prop); the measured run passed the mockup's sample id. ui-monospace is a system font keyword, not a missing font.

## CGNZ92-MCK-8 · Error frame (mobile, 390; measured on a temporary route, removed)
![mockup](design-check/CGNZ92-MCK-8-mockup.png) ![built](design-check/CGNZ92-MCK-8-built.png)
![diff](design-check/CGNZ92-MCK-8-diff.png)
Measured: 10.3% of pixels differ, 35 differences (first run: far more; missing rail, wrong radius, filled icons, wrong colours).
Differences left:
- "PM", "Priya Menon", "Reader", "Sign out" (rail block and header chip), "Welcome back, Priya", "Signed in with Microsoft Entra ID", "v1.0.0": sample data. The app has no identity or version to show with sign-in off in the measured run; the footer shows the sign-in line and the Sign out button when signed in, and "Welcome back" has no name.
- Mobile only: "Time entries", "Workspace", "Home", "Account" and "Close navigation" are measured missing and the drawer's text sizes differ: the mockup draws the open drawer off-canvas at x=-264, and the built drawer mounts when "Open navigation" is selected (it holds the same links, 48px rows, a close button). "Open navigation" is an icon button whose accessible name the script reads as text, so its size, font and radius differences are the script's reading of an icon control.
- Page height on mobile: the mockup scrolls inside a 100vh container, the built page scrolls as a whole; content order and spacing match.
- As CGNZ92-MCK-7; page title size 22px vs 16px compares the header crumb with the h1 of the same text.

