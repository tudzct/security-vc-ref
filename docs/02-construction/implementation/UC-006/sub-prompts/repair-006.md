# Repair 006 — cart breadcrumb

- UC/run: UC-006 / RUN-UC006-006
- Parent: docs/02-construction/coding-prompts/UC-006-security-coding-prompt.md
- Category/trigger: ui / ui_review
- Fingerprint: cart-breadcrumb-user-account
- Evidence: rendered /cart breadcrumb displays Home › User Account; UC06 and Figma frame specify the shopping-cart breadcrumb.
- Source before: sha256:9dff2abb3865c8d43fc5a4914b3dccc0257d98afd6683eb87e60fabd23ef1a3e
- Model: gpt-6.1-terra, high, standard; effective telemetry unavailable.
- Start: 2026-12-05T10:22:18.323+07:00 / 1796440938324

Render the correct cart breadcrumb in the shared shell while preserving other routes. Rebuild and verify. No test cases, API, schema or authorization changes.
