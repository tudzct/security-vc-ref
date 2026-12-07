# Repair 004 — Align the profile location fields

Category: UI  
Trigger: ui_review  
Evidence: At the Figma reference frame `478:17305` natural size `1920×2712`, Country/Region, States, and Zip Code share one row; the rendered Account Settings page at the same viewport puts Zip Code on a separate row and leaves the profile panel taller than the reference. The existing two-column `.profile-fields` grid assigns Country/Region to column one, places States in column two, then forces Zip Code into another row.

Update only `finalsource/fe/src/pages/AccountSettingsPage.tsx` and `finalsource/fe/src/index.css` so ordinary profile fields continue to use two equal-width fields per row, while the location row uses four equal tracks: Country/Region spans two tracks, States spans one, and Zip Code spans one. Keep the existing one-column mobile layout and ensure its grid-column overrides still apply. Preserve all field behavior, values, labels, validation, responsive semantics, API contracts, and the existing restriction against editing avatar, primary email, billing/shipping address, or password. Do not change backend code, schemas, auth/session behavior, or unrelated screens. Do not create or run tests. Rebuild with Docker Compose and inspect the same design-size page.
