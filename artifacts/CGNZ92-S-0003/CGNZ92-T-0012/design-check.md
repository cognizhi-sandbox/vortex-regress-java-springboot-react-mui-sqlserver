---
ticket: CGNZ92-T-0012
mockups: [CGNZ92-MCK-17, CGNZ92-MCK-18, CGNZ92-MCK-19, CGNZ92-MCK-20, CGNZ92-MCK-21, CGNZ92-MCK-22, CGNZ92-MCK-23, CGNZ92-MCK-24]
---
# Design check

Tokens changed: none; the mockups use the palette already in the theme. Measured with `design-measure.mjs` against the dev build (acceptance profile, stand-in provider, a stored Reader session); the validation, saved and save-failed states were reached by filling the form and pressing Save (the failed state with the POST answered 500). Screenshots, diff images and `.measure.json` are in `design-check/`.

## CGNZ92-MCK-17 · Record a time entry, empty form, 1440 (/record)
Measured: 5.0% of pixels differ, 53 differences.
Differences left:
- Sample data: "Priya Menon", the avatar initials, "v1.0.0" and the date/hours/note values the mockup shows; the built page shows the real signed-in name (here the stand-in token's subject).
- Shell parts shared with the Product access ticket (left-navigation identity block, header role chip and Sign out button, breadcrumb separator): the approved site shell decides them, as CGNZ92-MCK-13 recorded.
- Field labels: MUI's labelled outline field keeps the label inside the border where the mockup draws it above; heights and offsets of the inputs differ by a few pixels because of it. The copy, helper text, counter, "h" suffix and Save button are as drawn.

## CGNZ92-MCK-18 · Record a time entry, empty form, 390 (/record)
Measured: 15.8% of pixels differ, 67 differences.
Differences left:
- Sample data: "Priya Menon", the avatar initials, "v1.0.0" and the date/hours/note values the mockup shows; the built page shows the real signed-in name (here the stand-in token's subject).
- Shell parts shared with the Product access ticket (left-navigation identity block, header role chip and Sign out button, breadcrumb separator): the approved site shell decides them, as CGNZ92-MCK-13 recorded.
- Field labels: MUI's labelled outline field keeps the label inside the border where the mockup draws it above; heights and offsets of the inputs differ by a few pixels because of it. The copy, helper text, counter, "h" suffix and Save button are as drawn.

## CGNZ92-MCK-19 · Record a time entry, validation errors, 1440 (/record)
Measured: 7.6% of pixels differ, 65 differences.
Differences left:
- Sample data: "Priya Menon", the avatar initials, "v1.0.0" and the date/hours/note values the mockup shows; the built page shows the real signed-in name (here the stand-in token's subject).
- Shell parts shared with the Product access ticket (left-navigation identity block, header role chip and Sign out button, breadcrumb separator): the approved site shell decides them, as CGNZ92-MCK-13 recorded.
- Field labels: MUI's labelled outline field keeps the label inside the border where the mockup draws it above; heights and offsets of the inputs differ by a few pixels because of it. The copy, helper text, counter, "h" suffix and Save button are as drawn.

## CGNZ92-MCK-20 · Record a time entry, validation errors, 390 (/record)
Measured: 18.3% of pixels differ, 84 differences.
Differences left:
- Sample data: "Priya Menon", the avatar initials, "v1.0.0" and the date/hours/note values the mockup shows; the built page shows the real signed-in name (here the stand-in token's subject).
- Shell parts shared with the Product access ticket (left-navigation identity block, header role chip and Sign out button, breadcrumb separator): the approved site shell decides them, as CGNZ92-MCK-13 recorded.
- Field labels: MUI's labelled outline field keeps the label inside the border where the mockup draws it above; heights and offsets of the inputs differ by a few pixels because of it. The copy, helper text, counter, "h" suffix and Save button are as drawn.

## CGNZ92-MCK-21 · Record a time entry, saved, 1440 (/record)
Measured: 7.0% of pixels differ, 56 differences.
Differences left:
- Sample data: "Priya Menon", the avatar initials, "v1.0.0" and the date/hours/note values the mockup shows; the built page shows the real signed-in name (here the stand-in token's subject).
- Shell parts shared with the Product access ticket (left-navigation identity block, header role chip and Sign out button, breadcrumb separator): the approved site shell decides them, as CGNZ92-MCK-13 recorded.
- Field labels: MUI's labelled outline field keeps the label inside the border where the mockup draws it above; heights and offsets of the inputs differ by a few pixels because of it. The copy, helper text, counter, "h" suffix and Save button are as drawn.

## CGNZ92-MCK-22 · Record a time entry, saved, 390 (/record)
Measured: 17.6% of pixels differ, 70 differences.
Differences left:
- Sample data: "Priya Menon", the avatar initials, "v1.0.0" and the date/hours/note values the mockup shows; the built page shows the real signed-in name (here the stand-in token's subject).
- Shell parts shared with the Product access ticket (left-navigation identity block, header role chip and Sign out button, breadcrumb separator): the approved site shell decides them, as CGNZ92-MCK-13 recorded.
- Field labels: MUI's labelled outline field keeps the label inside the border where the mockup draws it above; heights and offsets of the inputs differ by a few pixels because of it. The copy, helper text, counter, "h" suffix and Save button are as drawn.

## CGNZ92-MCK-23 · Record a time entry, save failed, 1440 (/record)
Measured: 5.7% of pixels differ, 62 differences.
Differences left:
- Sample data: "Priya Menon", the avatar initials, "v1.0.0" and the date/hours/note values the mockup shows; the built page shows the real signed-in name (here the stand-in token's subject).
- Shell parts shared with the Product access ticket (left-navigation identity block, header role chip and Sign out button, breadcrumb separator): the approved site shell decides them, as CGNZ92-MCK-13 recorded.
- Field labels: MUI's labelled outline field keeps the label inside the border where the mockup draws it above; heights and offsets of the inputs differ by a few pixels because of it. The copy, helper text, counter, "h" suffix and Save button are as drawn.

## CGNZ92-MCK-24 · Record a time entry, save failed, 390 (/record)
Measured: 16.2% of pixels differ, 80 differences.
Differences left:
- Sample data: "Priya Menon", the avatar initials, "v1.0.0" and the date/hours/note values the mockup shows; the built page shows the real signed-in name (here the stand-in token's subject).
- Shell parts shared with the Product access ticket (left-navigation identity block, header role chip and Sign out button, breadcrumb separator): the approved site shell decides them, as CGNZ92-MCK-13 recorded.
- Field labels: MUI's labelled outline field keeps the label inside the border where the mockup draws it above; heights and offsets of the inputs differ by a few pixels because of it. The copy, helper text, counter, "h" suffix and Save button are as drawn.

