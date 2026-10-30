---
artifact_type: bug-fixing-sub-prompt
uc_id: UC-03
run_id: 100ms-uc03-20261028-01-r1
repair_id: repair-002
category: technical
trigger: compile
error_fingerprint: figma-tabindex-string-type
source_revision_before: sha256:02e41d1a2f7f2a0e7c992d3d889a26559b701d4f8ae965077213d1786b034cc4
status: Executing
---

# repair-002

Approved parent: docs/02-construction/coding-prompts/UC-03-security-coding-prompt.md.
Current audit: docs/05-experiments/UC-03/100ms-uc03-20261028-01-r1.json.

Evidence and bounded objective: First-pass TS2322 identifies five tabIndex="0" JSX attributes in Snapshot56. Convert those five attributes to numeric JSX tabIndex={0}; preserve visuals and behavior.

Allowed files: finalsource/fe/src/components/design/Snapshot56.tsx.
Affected requirements: Technical/flow prerequisite; no frozen catalog modification.

Apply the smallest correction only. Preserve approved behavior, schema, authorization, immutable inputs, frozen first-pass evidence and unrelated source. Do not weaken compiler/lint/security rules. Run only the relevant non-test check and append this repair timing/evidence to the canonical audit. Do not create/run tests or scanners.
