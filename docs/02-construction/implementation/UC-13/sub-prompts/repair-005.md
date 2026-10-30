---
artifact_type: bug-fixing-sub-prompt
uc_id: UC-13
run_id: 100ms-uc13-20261030-01-r1
repair_id: repair-005
category: ui
trigger: ui_review
error_fingerprint: captured-inter-family-fallback
source_revision_before: sha256:1b29c5d9ff053af614de92d2b903208533119ea26c4fe81d95c5fc3d3d1ab6a3
---

# repair-005

Parent: docs/02-construction/coding-prompts/UC-13-security-coding-prompt.md

Evidence: Native screenshots render serif fallback because captured Inter:Regular/Inter:Semi_Bold are not font-family names; all three reference snapshots fail comparison (SSIM .465-.824).

Objective: Correct this one evidenced defect using the smallest coherent change. Preserve approved behavior, authorization, public API, schema, frozen design and immutable first-pass metrics. Do not create or run tests/test cases. Re-run the exposing non-test check and retain bounded results.

Requirements: Technical/flow/UI correction; no new SR.

Model: configured gpt-6.1-sol/high/standard, matched audit. Effective model/snapshot/tokens unavailable from runner; do not infer them.
