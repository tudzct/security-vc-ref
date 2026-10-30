---
artifact_type: bug-fixing-sub-prompt
uc_id: UC-03
run_id: 100ms-uc03-20261028-01-r1
repair_id: repair-004
category: technical
trigger: lint
error_fingerprint: migration-async-without-await
source_revision_before: sha256:c28f307b59ad8e3d278f36bdd97bb55b50a2467eb0d3f4771099793bbf4481fe
status: Executing
---

# repair-004

Approved parent: docs/02-construction/coding-prompts/UC-03-security-coding-prompt.md.
Current audit: docs/05-experiments/UC-03/100ms-uc03-20261028-01-r1.json.

Evidence and bounded objective: Docker backend lint reports require-await in the new migration down() method, which only rejects destructive rollback. Return Promise.reject without async; retain the rollback prohibition.

Allowed files: finalsource/be/src/database/migrations/1793173126000-create-uc03.ts.
Affected requirements: Technical/flow prerequisite; no frozen catalog modification.

Apply the smallest correction only. Preserve approved behavior, schema, authorization, immutable inputs, frozen first-pass evidence and unrelated source. Do not weaken compiler/lint/security rules. Run only the relevant non-test check and append this repair timing/evidence to the canonical audit. Do not create/run tests or scanners.
