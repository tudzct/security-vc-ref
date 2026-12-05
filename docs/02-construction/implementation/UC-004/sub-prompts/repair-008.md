# Repair 008 — Render catalog rating stars with the frozen Figma asset

- Run: RUN-UC004-005; category: ui; trigger: ui_review.
- Evidence: `desktop-search-icon.png` shows missing star glyphs in Docker Chromium. The frozen Figma dataset contains the orange 16px star asset under node 394:7725.
- Fingerprint: `uc004-rating-stars-missing-glyph`.
- Before revision: sha256:74a7f0fac31012ca45cfcd946e2f22406bd4914349a7766f185cbdb9acfc3ef3.
- Start: 2026-12-04T02:15:41.814+07:00, epoch milliseconds 1796325341814.

Reuse the frozen Figma orange star SVG in place of the font-dependent star glyph. Preserve the existing rounded rating count and all API, schema and security behavior. Do not create or run tests.
