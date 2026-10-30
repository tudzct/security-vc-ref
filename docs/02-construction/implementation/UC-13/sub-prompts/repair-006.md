---
artifact_type: bug-fixing-sub-prompt
uc_id: UC-13
run_id: 100ms-uc13-20261030-01-r1
repair_id: repair-006
category: ui
trigger: ui_review
error_fingerprint: captured-video-tile-intrinsic-height
source_revision_before: sha256:83d8f59efb6c9ef0b9b511107265c486c5db42d41f23b7c3a64de32085b8ca6b
---

# repair-006

Parent: docs/02-construction/coding-prompts/UC-13-security-coding-prompt.md

Evidence: Frozen metadata requires Video Tile640x360; screenshots and source show Figma rotated aspect spacer collapses actual tile to135px, shifting entire centered preview. SSIM .816/.824.

Objective: Correct this one evidenced defect using the smallest coherent change. Preserve approved behavior, authorization, public API, schema, frozen design and immutable first-pass metrics. Do not create or run tests/test cases. Re-run the exposing non-test check and retain bounded results.

Requirements: Technical/flow/UI correction; no new SR.

Model: configured gpt-6.1-sol/high/standard, matched audit. Effective model/snapshot/tokens unavailable from runner; do not infer them.
