# Repair 006 — Apply Public Sans to the Shop page

- Run: RUN-UC004-005; category: ui; trigger: ui_review.
- Evidence: UC-04 requires Public Sans; `finalsource/fe/src/index.css` instead sets Inter. The natural-viewport capture is `docs/03-audit/UC-004/RUN-UC004-005-captures/desktop.png`.
- Fingerprint: `uc004-shop-font-not-public-sans`.
- Before revision: sha256:eca83e8fd7892907bfc9f073e10da1fa9dd2daf715f98cfcf81d655a1b13b2f4.
- Start: 2026-12-04T02:08:11.882+07:00, epoch milliseconds 1796324891882.

Bundle the Public Sans variable font with its license and apply it only while rendering `/shop`, including the shared layout. Preserve other screens, API, schema, security controls and UC behavior. Do not create or run tests.
