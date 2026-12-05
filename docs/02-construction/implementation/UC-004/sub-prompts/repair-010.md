# Repair 010 — Match Shop breadcrumb height

- Run: RUN-UC004-005; category: ui; trigger: ui_review.
- Evidence: Figma node 391:6834 specifies a 72px breadcrumb; the Shop screenshot and AppShell's vertical padding produce a shorter breadcrumb, shifting the content upward.
- Fingerprint: `uc004-shop-breadcrumb-height`.
- Before revision: sha256:6161673e48c82d59f9d596ac01848b0421f7e6622b0e8f56ea6ac0d54c76a724.
- Start: 2026-12-04T02:22:11.144+07:00, epoch milliseconds 1796325731145.

Use the existing 72px centered breadcrumb style for the Shop route. Preserve other routes, behavior, API, schema and security controls. Do not create or run tests.
