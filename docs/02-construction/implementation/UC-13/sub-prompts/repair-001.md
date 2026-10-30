---
artifact_type: bug-fixing-sub-prompt
uc_id: UC-13
run_id: 100ms-uc13-20261030-01-r1
repair_id: repair-001
category: technical
trigger: compile
error_fingerprint: worker-background-callback-narrowing
source_revision_before: sha256:e73c83739f0b1270a4ba4d8688becef231e6ea519e26d75008edb0959caa1411
---

# repair-001

Parent: docs/02-construction/coding-prompts/UC-13-security-coding-prompt.md

Evidence: Docker FE build TS18048/TS2345: mutable background possibly undefined inside segmentForVideo callback, background.worker.ts lines35-36.

Objective: Correct this one evidenced defect using the smallest coherent change. Preserve approved behavior, authorization, public API, schema, frozen design and immutable first-pass metrics. Do not create or run tests/test cases. Re-run the exposing non-test check and retain bounded results.

Requirements: Technical/flow/UI correction; no new SR.

Model: configured gpt-6.1-sol/high/standard, matched audit. Effective model/snapshot/tokens unavailable from runner; do not infer them.
