---
artifact_type: bug-fixing-sub-prompt
uc_id: UC-13
run_id: 100ms-uc13-20261030-01-r1
repair_id: repair-007
category: ui
trigger: ui_review
error_fingerprint: figma-logo-rotation-utilities
source_revision_before: sha256:cdb37ee74e10b05eae026da137ebe76bb7341ae7dda1c5ae714873b5c10605ce
---

# repair-007

Parent: docs/02-construction/coding-prompts/UC-13-security-coding-prompt.md

Evidence: Screenshot main logo is a cross: captured rotate-30/60/120/150 classes are absent from Tailwind3; frozen reference has six rotated bars. Preserve exact visible logo geometry despite aggregate SSIM passing.

Objective: Correct this one evidenced defect using the smallest coherent change. Preserve approved behavior, authorization, public API, schema, frozen design and immutable first-pass metrics. Do not create or run tests/test cases. Re-run the exposing non-test check and retain bounded results.

Requirements: Technical/flow/UI correction; no new SR.

Model: configured gpt-6.1-sol/high/standard, matched audit. Effective model/snapshot/tokens unavailable from runner; do not infer them.
