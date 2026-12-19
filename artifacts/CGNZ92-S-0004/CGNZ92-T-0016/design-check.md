---
ticket: CGNZ92-T-0016
mockups: [CGNZ92-MCK-25, CGNZ92-MCK-26, CGNZ92-MCK-27, CGNZ92-MCK-28, CGNZ92-MCK-29, CGNZ92-MCK-30, CGNZ92-MCK-31, CGNZ92-MCK-32]
---
# Design check

Tokens changed: none; the mockups use the palette already in the theme. Measured with `design-measure.mjs` against the dev build (acceptance profile, stand-in provider, stored sessions of a Reader, an Admin and a Reader with no entries; a Holidays stand-in returning 25 and 26 Dec, and none running for MCK-31/32). Screenshots, diff images and `.measure.json` are in `design-check/`.

## CGNZ92-MCK-25 · Reader own entries, 1440 (/review)
Measured: 7.5% of pixels differ, 95 differences.
Differences left:
- Sample data: names, avatars, entry notes, totals ("1–7 of 37"), "v1.0.0", the "Today" tick and the mockup's fixed month.
- Shell parts decided by the approved site shell (left-navigation identity block, header role chip and Sign out, breadcrumb separators).
- MUI X components draw their own chrome where the mockup drew a custom table, chart and pager: the Data Grid's pager ("Rows per page", "Go to next page") and sort buttons, the Chart's tick labels (every seventh day, "8 Dec" rather than "7 Dec"), and a person's id in the Person column where the mockup shows names with avatars (the API returns the user id only).
- The mockup's "🔒 Locked week" row marker is not built: the entries API does not return the lock state of a row.

## CGNZ92-MCK-26 · Reader own entries, 390 (/review)
Measured: 13.7% of pixels differ, 105 differences.
Differences left:
- Sample data: names, avatars, entry notes, totals ("1–7 of 37"), "v1.0.0", the "Today" tick and the mockup's fixed month.
- Shell parts decided by the approved site shell (left-navigation identity block, header role chip and Sign out, breadcrumb separators).
- MUI X components draw their own chrome where the mockup drew a custom table, chart and pager: the Data Grid's pager ("Rows per page", "Go to next page") and sort buttons, the Chart's tick labels (every seventh day, "8 Dec" rather than "7 Dec"), and a person's id in the Person column where the mockup shows names with avatars (the API returns the user id only).
- The mockup's "🔒 Locked week" row marker is not built: the entries API does not return the lock state of a row.

## CGNZ92-MCK-27 · Admin Everyone's entries, 1440 (/review)
Measured: 8.0% of pixels differ, 112 differences.
Differences left:
- Sample data: names, avatars, entry notes, totals ("1–7 of 37"), "v1.0.0", the "Today" tick and the mockup's fixed month.
- Shell parts decided by the approved site shell (left-navigation identity block, header role chip and Sign out, breadcrumb separators).
- MUI X components draw their own chrome where the mockup drew a custom table, chart and pager: the Data Grid's pager ("Rows per page", "Go to next page") and sort buttons, the Chart's tick labels (every seventh day, "8 Dec" rather than "7 Dec"), and a person's id in the Person column where the mockup shows names with avatars (the API returns the user id only).
- The mockup's "🔒 Locked week" row marker is not built: the entries API does not return the lock state of a row.

## CGNZ92-MCK-28 · Admin Everyone's entries, 390 (/review)
Measured: 13.6% of pixels differ, 114 differences.
Differences left:
- Sample data: names, avatars, entry notes, totals ("1–7 of 37"), "v1.0.0", the "Today" tick and the mockup's fixed month.
- Shell parts decided by the approved site shell (left-navigation identity block, header role chip and Sign out, breadcrumb separators).
- MUI X components draw their own chrome where the mockup drew a custom table, chart and pager: the Data Grid's pager ("Rows per page", "Go to next page") and sort buttons, the Chart's tick labels (every seventh day, "8 Dec" rather than "7 Dec"), and a person's id in the Person column where the mockup shows names with avatars (the API returns the user id only).
- The mockup's "🔒 Locked week" row marker is not built: the entries API does not return the lock state of a row.

## CGNZ92-MCK-29 · Lock a week confirmation, 1440 (/review)
Measured: 99.0% of pixels differ, 73 differences.
Differences left:
- Sample data: names, avatars, entry notes, totals ("1–7 of 37"), "v1.0.0", the "Today" tick and the mockup's fixed month.
- Shell parts decided by the approved site shell (left-navigation identity block, header role chip and Sign out, breadcrumb separators).
- MUI X components draw their own chrome where the mockup drew a custom table, chart and pager: the Data Grid's pager ("Rows per page", "Go to next page") and sort buttons, the Chart's tick labels (every seventh day, "8 Dec" rather than "7 Dec"), and a person's id in the Person column where the mockup shows names with avatars (the API returns the user id only).
- The mockup's "🔒 Locked week" row marker is not built: the entries API does not return the lock state of a row.
- The dialog is drawn over MUI's dimmed backdrop, which the mockup paints differently, hence the high pixel share.

## CGNZ92-MCK-30 · Lock a week confirmation, 390 (/review)
Measured: 98.3% of pixels differ, 59 differences.
Differences left:
- Sample data: names, avatars, entry notes, totals ("1–7 of 37"), "v1.0.0", the "Today" tick and the mockup's fixed month.
- Shell parts decided by the approved site shell (left-navigation identity block, header role chip and Sign out, breadcrumb separators).
- MUI X components draw their own chrome where the mockup drew a custom table, chart and pager: the Data Grid's pager ("Rows per page", "Go to next page") and sort buttons, the Chart's tick labels (every seventh day, "8 Dec" rather than "7 Dec"), and a person's id in the Person column where the mockup shows names with avatars (the API returns the user id only).
- The mockup's "🔒 Locked week" row marker is not built: the entries API does not return the lock state of a row.
- The dialog is drawn over MUI's dimmed backdrop, which the mockup paints differently, hence the high pixel share.

## CGNZ92-MCK-31 · holidays unavailable, no entries, 1440 (/review)
Measured: 4.7% of pixels differ, 46 differences.
Differences left:
- Sample data: names, avatars, entry notes, totals ("1–7 of 37"), "v1.0.0", the "Today" tick and the mockup's fixed month.
- Shell parts decided by the approved site shell (left-navigation identity block, header role chip and Sign out, breadcrumb separators).
- MUI X components draw their own chrome where the mockup drew a custom table, chart and pager: the Data Grid's pager ("Rows per page", "Go to next page") and sort buttons, the Chart's tick labels (every seventh day, "8 Dec" rather than "7 Dec"), and a person's id in the Person column where the mockup shows names with avatars (the API returns the user id only).
- The mockup's "🔒 Locked week" row marker is not built: the entries API does not return the lock state of a row.

## CGNZ92-MCK-32 · holidays unavailable, no entries, 390 (/review)
Measured: 15.8% of pixels differ, 62 differences.
Differences left:
- Sample data: names, avatars, entry notes, totals ("1–7 of 37"), "v1.0.0", the "Today" tick and the mockup's fixed month.
- Shell parts decided by the approved site shell (left-navigation identity block, header role chip and Sign out, breadcrumb separators).
- MUI X components draw their own chrome where the mockup drew a custom table, chart and pager: the Data Grid's pager ("Rows per page", "Go to next page") and sort buttons, the Chart's tick labels (every seventh day, "8 Dec" rather than "7 Dec"), and a person's id in the Person column where the mockup shows names with avatars (the API returns the user id only).
- The mockup's "🔒 Locked week" row marker is not built: the entries API does not return the lock state of a row.

