# Repair 008 — cart price change notice

- UC/run: UC-006 / RUN-UC006-006
- Parent: docs/02-construction/coding-prompts/UC-006-security-coding-prompt.md
- Category/trigger: flow / flow_review
- Fingerprint: cart-price-change-notice-missing
- Evidence: UC06 exception E.4 requires the exact notice when a known displayed price changes after refresh/save; no implementation of that notice exists in the frontend.
- Source before: sha256:0030695f7a183f86be5cd1dd08c7d9058ac36998c8e7cc9dbd78f4560aaf3063
- Model: gpt-6.1-terra, high, standard; effective telemetry unavailable.
- Start: 2026-12-05T10:28:03.536+07:00 / 1796441283536

Compare known unit prices on new cart responses and show the exact UC notice when they change. Preserve server prices, existing draft and error behavior; do not alter APIs, schema, authorization or unrelated flows. Rebuild frontend. Do not create tests.
