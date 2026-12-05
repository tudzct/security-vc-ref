# repair-003 — Checkout assurance artwork

- Run: RUN-UC005-005; category: ui; trigger: ui_review.
- Parent: docs/02-construction/coding-prompts/UC-005-security-coding-prompt.md
- Fingerprint: uc005-payment-artwork-omitted.
- Before: sha256:e41ce95b8e179014a4188469caa9cdf58d79c105830f664f39c60d64f86cb1db.
- Start: 2026-12-04T12:14:00.590+07:00 / 1796361240590.
- Evidence: the frozen design context for node 399:4037 contains payment-method artwork beneath the assurance caption; the initial UI/source rendered only the caption.
- Objective: Include the checksum-bound local Figma payment-method artwork as visual content in the existing assurance block. Do not implement payment actions, change security controls, API, or unrelated UI. Do not create or run tests or test cases.
