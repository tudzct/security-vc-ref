# Repair 005 — Restore product card hover controls

- Run: RUN-UC004-005; category: ui; trigger: ui_review.
- Evidence: Figma node 394:7733 includes a shaded product image with heart, cart and eye controls; ShopPage has no corresponding visible group. UC-04 requires out-of-scope actions to remain visibly unavailable.
- Fingerprint: `uc004-product-hover-controls-omitted`.
- Before revision: sha256:e06c1f1965d2cddd1e88eb318e175cd073d1636935935d3dc7b2834d34425ea6.
- Start: 2026-12-04T01:13:47.248+07:00, epoch milliseconds 1796321627248.

Render the three frozen Figma icons in the card hover state with disabled actions and scope explanations. Preserve all API, schema and active shopping behavior. Do not create or run tests.
