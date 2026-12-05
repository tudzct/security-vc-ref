# Repair 007 — Render the Shop search icon reliably

- Run: RUN-UC004-005; category: ui; trigger: ui_review.
- Evidence: `desktop-public-sans.png` shows the Shop search button displaying a missing glyph in Chromium; Figma node 391:6927 shows a magnifying-glass icon.
- Fingerprint: `uc004-shop-search-missing-glyph`.
- Before revision: sha256:54d6904f6fea653db274a2584939a7ece9ccea15281dc41fa94cade6987213be.
- Start: 2026-12-04T02:13:08.504+07:00, epoch milliseconds 1796325188504.

Replace the text glyph in the Shop submit button with the existing local search SVG. Preserve its accessible name and submit behavior. Do not change the API, schema, security controls or generate tests.
