---
artifact_type: bug-fixing-sub-prompt
uc_id: UC-13
run_id: 100ms-uc13-20261030-01-r1
repair_id: repair-002
category: technical
trigger: lint
error_fingerprint: background-effect-cleanup-epoch
source_revision_before: sha256:fcb61ea23f611ce4756d6ebddcf6abdbc1d96834e8ab0dd76852c34d26cc2d22
---

# repair-002

Parent: docs/02-construction/coding-prompts/UC-13-security-coding-prompt.md

Evidence: Docker FE lint reports react-hooks/exhaustive-deps: epoch.current may change before cleanup at useBackground.ts:24.

Objective: Correct this one evidenced defect using the smallest coherent change. Preserve approved behavior, authorization, public API, schema, frozen design and immutable first-pass metrics. Do not create or run tests/test cases. Re-run the exposing non-test check and retain bounded results.

Requirements: Technical/flow/UI correction; no new SR.

Model: configured gpt-6.1-sol/high/standard, matched audit. Effective model/snapshot/tokens unavailable from runner; do not infer them.
