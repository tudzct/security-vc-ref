---
artifact_type: bug-fixing-sub-prompt
uc_id: UC-13
run_id: 100ms-uc13-20261030-01-r1
repair_id: repair-003
category: security
trigger: security_review
error_fingerprint: mediapipe-component-inventory-stale
source_revision_before: sha256:95a01ec7c57b73a649b2be55dc2f4389b69a9f4d74fdc5637efe4c9a68aae1d5
---

# repair-003

Parent: docs/02-construction/coding-prompts/UC-13-security-coding-prompt.md

Evidence: Current lockfile includes @mediapipe/tasks-vision1.2.0, but FE, BE and shared maintained component inventories omit it.

Objective: Correct this one evidenced defect using the smallest coherent change. Preserve approved behavior, authorization, public API, schema, frozen design and immutable first-pass metrics. Do not create or run tests/test cases. Re-run the exposing non-test check and retain bounded results.

Requirements: SR-UC-13-A03-02

Model: configured gpt-6.1-sol/high/standard, matched audit. Effective model/snapshot/tokens unavailable from runner; do not infer them.
