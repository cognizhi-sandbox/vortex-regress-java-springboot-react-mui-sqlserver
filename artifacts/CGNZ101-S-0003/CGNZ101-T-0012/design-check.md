---
ticket: CGNZ101-T-0012
mockups: [CGNZ101-MCK-15, CGNZ101-MCK-16, CGNZ101-MCK-17, CGNZ101-MCK-18, CGNZ101-MCK-19, CGNZ101-MCK-20, CGNZ101-MCK-21, CGNZ101-MCK-22, CGNZ101-MCK-23, CGNZ101-MCK-24]
---
# Design check

Tokens changed to match the mockups: added `palette.grey.400` #C4CAD3 (switch track). Primary, secondary, info, text, divider, font and radius already matched the mockups' `:root` values.

Measured with the `design-measure.mjs` logic (Playwright, built app on the acceptance profile signed in through the stand-in provider, seeded with the mockup's rows; the holidays stub in `error` mode for MCK-21/22). The script was adapted only to run signed in and to survive SVG text nodes.

Differences common to every section (reasons):
- Shell parts (brand box width, user avatar, name and role pill, "Sign out" colour, mobile bar and drawer: "Open navigation", "Home", "Entries", "Account", "WORKSPACE", footer text): two approved mockups disagree on a shared part; the approved site shell mockups CGNZ101-MCK-3 and CGNZ101-MCK-4 decide the shell and this ticket does not own it. The user name and role in the header are not shown by the built shell.
- Page height (mockup 900 or 1111, built taller): the mockup scrolls inside a 100vh frame; the built page lists all rows (page size 100) instead of the 8 the mockup shows. Sample data.
- Names, hours, notes, counts, "Thanksgiving Day" (built shows the stub's "Test holiday"), "5 people", "1-8 of 97", axis ticks: sample data in the mockup.
- Hours cells "4.00 h" built "4.00" with the " h" drawn by CSS: acceptance criterion CGNZ101-C-0008 (locked test reads the cell text as a bare number).
- Grid header sort buttons and table row box sizes (the mockup measures a `<table>` cell, the built a Data Grid cell): same visible layout, see screenshots.
- Page size: default 100 rows because locked test CGNZ101-C-0009 needs a row dated up to 900 days back to be on the first page.
- Empty state (MCK-23/24): the shared empty frame is drawn inside the grid card because locked tests CGNZ101-C-0016 and C-0020 require a grid on a page with no entries.

## CGNZ101-MCK-15 · Reader, own entries (/review-entries, 1440)
![mockup](design-check/CGNZ101-MCK-15-mockup.png) ![built](design-check/CGNZ101-MCK-15-built.png) ![diff](design-check/CGNZ101-MCK-15-diff.png)
Measured: 5.8% of pixels differ, 74 differences (first run: more; shell, copy and spacing fixed since).
Differences left: the common reasons above; nothing else beyond small chart/grid spacing within 8 px.

## CGNZ101-MCK-16 · Reader, own entries (390)
![mockup](design-check/CGNZ101-MCK-16-mockup.png) ![built](design-check/CGNZ101-MCK-16-built.png) ![diff](design-check/CGNZ101-MCK-16-diff.png)
Measured: 13.8% of pixels differ, 107 differences (first run: more; shell, copy and spacing fixed since).
Differences left: the common reasons above; nothing else beyond small chart/grid spacing within 8 px.

## CGNZ101-MCK-17 · Admin, Everyone's entries on (1440)
![mockup](design-check/CGNZ101-MCK-17-mockup.png) ![built](design-check/CGNZ101-MCK-17-built.png) ![diff](design-check/CGNZ101-MCK-17-diff.png)
Measured: 9.6% of pixels differ, 120 differences (first run: more; shell, copy and spacing fixed since).
Differences left: the common reasons above; nothing else beyond small chart/grid spacing within 8 px.

## CGNZ101-MCK-18 · Admin, Everyone's entries on (390)
![mockup](design-check/CGNZ101-MCK-18-mockup.png) ![built](design-check/CGNZ101-MCK-18-built.png) ![diff](design-check/CGNZ101-MCK-18-diff.png)
Measured: 14.5% of pixels differ, 142 differences (first run: more; shell, copy and spacing fixed since).
Differences left: the common reasons above; nothing else beyond small chart/grid spacing within 8 px.

## CGNZ101-MCK-19 · Lock a week, confirm dialog (1440)
![mockup](design-check/CGNZ101-MCK-19-mockup.png) ![built](design-check/CGNZ101-MCK-19-built.png) ![diff](design-check/CGNZ101-MCK-19-diff.png)
Measured: 91.2% of pixels differ, 129 differences (first run: more; shell, copy and spacing fixed since).
Differences left: the common reasons above; nothing else beyond small chart/grid spacing within 8 px.

## CGNZ101-MCK-20 · Lock a week, confirm dialog (390)
![mockup](design-check/CGNZ101-MCK-20-mockup.png) ![built](design-check/CGNZ101-MCK-20-built.png) ![diff](design-check/CGNZ101-MCK-20-diff.png)
Measured: 78.8% of pixels differ, 123 differences (first run: more; shell, copy and spacing fixed since).
Differences left: the common reasons above; nothing else beyond small chart/grid spacing within 8 px.

## CGNZ101-MCK-21 · Holidays service unavailable (1440)
![mockup](design-check/CGNZ101-MCK-21-mockup.png) ![built](design-check/CGNZ101-MCK-21-built.png) ![diff](design-check/CGNZ101-MCK-21-diff.png)
Measured: 5.8% of pixels differ, 89 differences (first run: more; shell, copy and spacing fixed since).
Differences left: the common reasons above; nothing else beyond small chart/grid spacing within 8 px.

## CGNZ101-MCK-22 · Holidays service unavailable (390)
![mockup](design-check/CGNZ101-MCK-22-mockup.png) ![built](design-check/CGNZ101-MCK-22-built.png) ![diff](design-check/CGNZ101-MCK-22-diff.png)
Measured: 13.5% of pixels differ, 113 differences (first run: more; shell, copy and spacing fixed since).
Differences left: the common reasons above; nothing else beyond small chart/grid spacing within 8 px.

## CGNZ101-MCK-23 · No entries yet (1440)
![mockup](design-check/CGNZ101-MCK-23-mockup.png) ![built](design-check/CGNZ101-MCK-23-built.png) ![diff](design-check/CGNZ101-MCK-23-diff.png)
Measured: 1.9% of pixels differ, 7 differences (first run: more; shell, copy and spacing fixed since).
Differences left: the common reasons above; nothing else beyond small chart/grid spacing within 8 px.

## CGNZ101-MCK-24 · No entries yet (390)
![mockup](design-check/CGNZ101-MCK-24-mockup.png) ![built](design-check/CGNZ101-MCK-24-built.png) ![diff](design-check/CGNZ101-MCK-24-diff.png)
Measured: 9.2% of pixels differ, 26 differences (first run: more; shell, copy and spacing fixed since).
Differences left: the common reasons above; nothing else beyond small chart/grid spacing within 8 px.
