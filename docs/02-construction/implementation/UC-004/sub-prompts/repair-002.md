# Repair 002 — Shop selection accent color

- Run: RUN-UC004-005; category: ui; trigger: ui_review.
- Evidence: the running Shop shows blue selected category and price radio controls, whereas Figma node 394:7680 uses orange selection controls.
- Fingerprint: `uc004-shop-selection-accent-blue`.
- Before revision: sha256:f4f6c591e565c603ef55d01b45051f9a99a8e7e5daeae6aedd0944f0c208cb64.
- Start: 2026-12-04T00:51:08.364+07:00, epoch milliseconds 1796320268365.

Set the Shop sidebar radio and checkbox accent to the frozen design orange while retaining native controls and accessibility. Preserve business behavior, API, schema and unrelated pages. Do not create or run tests.
