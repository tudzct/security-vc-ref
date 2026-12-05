# Repair 004 — Avoid duplicate request after page normalization

- Run: RUN-UC004-005; category: flow; trigger: flow_review.
- Evidence: for an out-of-range page, ShopPage replaces the URL using `setParams`; `query` is an effect dependency, so the same already-returned page is fetched again. UC-04 E.3 explicitly prohibits that redundant request.
- Fingerprint: `uc004-clamped-page-duplicate-request`.
- Before revision: sha256:ceaebcd38fb03520bdd1f872c3c103ae3f89ebdd6c1bc60582c8a2ace4e4bec2.
- Start: 2026-12-04T00:56:28.253+07:00, epoch milliseconds 1796320588254.

Skip only the effect triggered by replacing the URL with the page already returned by the server. Keep history navigation and all later criteria changes functional, clear the loading state, and preserve API and schema. Do not create or run tests.
