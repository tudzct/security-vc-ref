# Bug-fixing Sub-prompt — repair-002

## Run context
- UC-01 — Review Join Preview and Permissions
- Run: 100ms-uc01-fresh-20261028-order2-r1
- Parent: docs/02-construction/coding-prompts/UC-01-security-coding-prompt.md (Approved)
- Category/trigger: ui / ui_review
- Model: gpt-6.1-sol / medium / standard; effective telemetry unavailable.
- Error fingerprint: desktop-live-tile-aspect-height-180-vs-360
- Exact evidence: visual-comparison.json: 6007:51317=0.822419, 6007:51341=0.841408, 6066:89800=0.822954, 6066:89824=0.841465; native Figma live tile 480x360 but captured aspect helper renders 480x180.
- Source revision before: sha256:8e07a724f617d1ea2d750059eebe432fd9c763fa06843d4761dc4e2cc5200c23
- Automatic start ISO/epoch: 2026-10-28T02:14:43.812+07:00 / 1793128483812
- Frozen SR objective: []

## Objective
Restore the native 480x360 video tile for the four desktop live/menu frames. Preserve the complete node tree, camera binding and all other frame geometries. Rebuild and compare each affected native viewport with frozen export.png.

## Mandatory boundaries
Fix only this evidenced defect in ['finalsource/fe/src/pages/preview.css']. Preserve business behavior, authorization, API, schema, environment secrets, unrelated UI and volumes. Do not modify the immutable UC/dataset or weaken Prompt E. No tests/test cases. Preserve first_pass_security.

## Completion
Rebuild current source, rerun the exposing non-test check and smallest related runtime/visual evidence. Capture the dedicated end timestamp and append one repair record through audit-generation-metrics. Report unresolved evidence honestly.
