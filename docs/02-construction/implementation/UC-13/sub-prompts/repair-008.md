---
artifact_type: bug-fixing-sub-prompt
uc_id: UC-13
run_id: 100ms-uc13-20261030-01-r1
repair_id: repair-008
category: flow
trigger: flow_review
error_fingerprint: missing-camera-selection-silent-return
source_revision_before: sha256:f08d5eef5839fdb730bf23e3d1066a896360dc25b1aeeafb792fba282f0d1a98
---

# repair-008

Parent: docs/02-construction/coding-prompts/UC-13-security-coding-prompt.md

Evidence: Source review useBackground.select returns immediately when source is undefined, so choosing an active image after camera-off cannot display EF-1 safe failure. Preserve prior selection and report failure instead.

Objective: Correct this one evidenced defect using the smallest coherent change. Preserve approved behavior, authorization, public API, schema, frozen design and immutable first-pass metrics. Do not create or run tests/test cases. Re-run the exposing non-test check and retain bounded results.

Requirements: Technical/flow/UI correction; no new SR.

Model: configured gpt-6.1-sol/high/standard, matched audit. Effective model/snapshot/tokens unavailable from runner; do not infer them.
