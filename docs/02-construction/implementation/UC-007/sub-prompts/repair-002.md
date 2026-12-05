# Repair 002 — enforce safe monetary arithmetic on the server

- UC/run: UC-007 / RUN-UC007-001
- Parent: `docs/02-construction/coding-prompts/UC-007-security-coding-prompt.md`
- Category/trigger: security / security_review
- Requirement: SR-UC-007-A06-05
- Fingerprint: checkout-server-unsafe-cent-arithmetic
- Before revision: `sha256:55820420a8bd73f33c6971a402e647456ba4b5de2c952eb3a70bb9c959580649`
- Evidence: client validates integer monetary values, but server multiplication and aggregation can exceed JavaScript's safe-integer range.
- Requested/effective model: gpt-6.1-terra, high, standard; snapshot unavailable.

Reject unrepresentable line, subtotal and total values on the backend without wrapping or displaying fabricated totals. Preserve API behavior, schema and ownership. Rebuild the backend using Docker and append measured repair evidence. Do not create or run tests.
