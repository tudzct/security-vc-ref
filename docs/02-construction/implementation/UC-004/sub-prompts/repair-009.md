# Repair 009 — Restore Shop content width

- Run: RUN-UC004-005; category: ui; trigger: ui_review.
- Evidence: UC-04 specifies a 1320px content area, but the Shop shell sets max-width 1320px including 16px padding on each side, leaving 1288px. Natural-viewport screenshots show the content starting at x=316 instead of the reference x=300.
- Fingerprint: `uc004-shop-content-width-1288`.
- Before revision: sha256:1b4b18c3818a77661c69d1b3fe6b6180533ec8ca3a16b75a5b5fe5ca3e2426da.
- Start: 2026-12-04T02:19:48.972+07:00, epoch milliseconds 1796325588972.

Set the Shop shell's outer maximum width to 1352px so its 16px side padding leaves 1320px of content. Preserve padding on narrow viewports and all other pages, behavior, API, schema and security controls. Do not create or run tests.
