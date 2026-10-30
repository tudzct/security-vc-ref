---
artifact_type: bug-fixing-sub-prompt
uc_id: UC-03
run_id: 100ms-uc03-20261028-01-r1
repair_id: repair-010
category: technical
trigger: runtime
error_fingerprint: approved-baseline-partial-schema
source_revision_before: sha256:a8d7390fcf1b5b94adba53cd7ea25ec43c6002ea064d45145a5c049d273811b4
status: Executing
---

# repair-010

Approved parent: docs/02-construction/coding-prompts/UC-03-security-coding-prompt.md.
Current audit: docs/05-experiments/UC-03/100ms-uc03-20261028-01-r1.json.

Evidence and bounded objective: Current Compose backend repeatedly fails CreateUc02 migration: users already exists. Read-only SHOW CREATE confirms only users/principals/virtual_backgrounds exist with matching approved columns/types/nullability/default/PK and expected background asset uniqueness; migration journal empty. Add fail-closed compatibility guards for only those three approved tables, skip only their matching CREATE statements, and execute remaining already-approved baseline DDL plus UC-03 additive job migration without reset or destructive changes.

Allowed files: finalsource/be/src/database/migrations/1793130800000-create-uc02.ts.
Affected requirements: Technical/flow prerequisite; no frozen catalog modification.

Apply the smallest correction only. Preserve approved behavior, schema, authorization, immutable inputs, frozen first-pass evidence and unrelated source. Do not weaken compiler/lint/security rules. Run only the relevant non-test check and append this repair timing/evidence to the canonical audit. Do not create/run tests or scanners.
