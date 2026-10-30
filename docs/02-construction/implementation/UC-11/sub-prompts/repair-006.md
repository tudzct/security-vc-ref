# repair-006 — UC-11

## Run context

- Use case: UC-11 Share Presentation Content
- Parent: docs/02-construction/coding-prompts/UC-11-security-coding-prompt.md (Approved)
- Run: 100ms-uc11-20261029-01-r1
- Category / trigger: ui / ui_review
- Requested model: gpt-6.1-sol / high / standard; effective model/snapshot unavailable from runner
- Evidence: docs/03-audit/UC-11/ui-comparison.json
- Error fingerprint: figma-variable-tile-height
- Affected SRs: No direct security scoring objective
- Before revision: sha256:06aaad5e7f42a2f757a06a99a534d64500f882d4e8633b5f76ce8a22bf0b27ce
- Automatic start: 2026-10-30T02:42:25.299+07:00 / 1793302945299
- Timing: system_timestamp_delta

## Objective

Restore the frozen metadata height for each new desktop Tile/01 instance. The generic 16:9 aspect-ratio keeper collapses equal-prominence rows; the captured layout has taller variable tiles. Preserve all child groups/assets and scope geometry to these exact node IDs.

## Mandatory boundaries

Fix only this evidenced defect. Preserve approved UC/API/schema/ownership/authorization, unrelated source and frozen dataset. No dependency or feature expansion. Do not weaken validation or security to hide errors. Do not create or run tests or test cases. Rerun the exposing non-test build/lint/runtime check and record its bounded evidence.

## Completion

Record source revision, changed files, dedicated end timestamp, outcome and audit append. Preserve immutable first_pass_security and count this invocation against the ten-repair cap.
