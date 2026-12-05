# Repair 004 — serialize creation of browser cart

- UC/run: UC-006 / RUN-UC006-006
- Parent: docs/02-construction/coding-prompts/UC-006-security-coding-prompt.md
- Category/trigger: security / security_review
- SR: SR-UC-006-A06-05
- Fingerprint: cart-concurrent-first-mutation-unique-race
- Evidence: a missing cart is selected under READ COMMITTED and then inserted; two concurrent first mutations can both see no row and one fails at the unique token constraint instead of checking the updated revision.
- Source before: sha256:b42cfa4e5515c58c30716b7c260f865dee56c1bf70e8ac4c4ff00d581a6ee279
- Model: gpt-6.1-terra, high, standard; effective telemetry unavailable.
- Start: 2026-12-05T10:16:56.187+07:00 / 1796440616187

Serialize first-cart creation against the unique browser-token hash and re-read the row under lock before revision checks. Preserve UC semantics, approved schema, API and ownership rules. Rebuild backend; do not create tests.
