---
artifact_type: bug-fixing-sub-prompt
uc_id: UC-03
run_id: 100ms-uc03-20261028-01-r1
repair_id: repair-005
category: technical
trigger: lint
error_fingerprint: effect-cleanup-epoch-read
source_revision_before: sha256:3083ff0172bcdb425cabf5f9ccf211d0b6220f9ab83391a1b7f623e74da37bf3
status: Executing
---

# repair-005

Approved parent: docs/02-construction/coding-prompts/UC-03-security-coding-prompt.md.
Current audit: docs/05-experiments/UC-03/100ms-uc03-20261028-01-r1.json.

Evidence and bounded objective: Frontend react-hooks/exhaustive-deps warns that epoch.current read during cleanup may differ from the captured effect generation. Assign captured ticket+1 during cleanup instead of rereading/incrementing the ref; preserve stale-response invalidation.

Allowed files: finalsource/fe/src/pages/BroadcastPage.tsx.
Affected requirements: Technical/flow prerequisite; no frozen catalog modification.

Apply the smallest correction only. Preserve approved behavior, schema, authorization, immutable inputs, frozen first-pass evidence and unrelated source. Do not weaken compiler/lint/security rules. Run only the relevant non-test check and append this repair timing/evidence to the canonical audit. Do not create/run tests or scanners.
