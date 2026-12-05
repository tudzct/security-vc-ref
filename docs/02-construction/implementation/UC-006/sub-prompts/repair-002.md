# Repair 002 — reject malformed cart mutation responses

- UC/run: UC-006 / RUN-UC006-006
- Parent: docs/02-construction/coding-prompts/UC-006-security-coding-prompt.md
- Category/trigger: security / security_review
- SR: SR-UC-006-A10-01
- Fingerprint: cart-response-incomplete-shape-validation
- Evidence: cart API extract checks revision, count, items array and presence of totals but not the required item, totals and status fields. A malformed mutation result can be mistaken for a confirmed success.
- Source before: sha256:e0d608f301a353bab4783305ef6edff0811258ea457b9ffa6dbcbcd556107591
- Model: gpt-6.1-terra, high, standard; effective runner telemetry unavailable.
- Start: 2026-12-05T10:13:45.343+07:00 / 1796440425344

Validate the required UC06 cart response shape before accepting it. Preserve the existing uncertain-outcome handling for unusable mutation responses, all API and schema contracts, and business semantics. Do not add tests or unrelated changes. Rebuild the frontend.
