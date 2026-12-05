# Repair 003 — validate cart response invariants

- UC/run: UC-006 / RUN-UC006-006
- Parent: docs/02-construction/coding-prompts/UC-006-security-coding-prompt.md
- Category/trigger: security / security_review
- SR: SR-UC-006-A10-01
- Fingerprint: cart-response-unchecked-bounds-and-totals
- Evidence: repair-002 checks field types but accepts out-of-range quantities and totals inconsistent with item data.
- Source before: sha256:151587d9f3ea567bf90fee7c2664204de54ec02110cfe99b68f6bc9c3ade03fd
- Model: gpt-6.1-terra, high, standard; effective telemetry unavailable.
- Start: 2026-12-05T10:15:15.793+07:00 / 1796440515793

Validate the specified cart bounds, item statuses, identifiers, sums and totals before consuming an API response; preserve uncertain-outcome behavior. No changes to schema, API or unrelated functionality. Rebuild frontend; do not create tests.
