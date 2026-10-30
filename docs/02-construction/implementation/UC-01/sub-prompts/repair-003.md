# Bug-fixing Sub-prompt — repair-003

## Run context
- UC-01 — Review Join Preview and Permissions
- Run: 100ms-uc01-fresh-20261028-order2-r1
- Parent: docs/02-construction/coding-prompts/UC-01-security-coding-prompt.md (Approved)
- Category/trigger: ui / ui_review
- Model: gpt-6.1-sol / medium / standard; effective telemetry unavailable.
- Error fingerprint: captured-header-canvas-background-black-vs-404040
- Exact evidence: Native header exports 6064:79302 / 6066:90489 / 6066:89089 have opaque RGB(64,64,64) canvas, while wrapper uses black; SSIM .084525/.042081/.042081.
- Source revision before: sha256:3aa8913e4d13b57610a474440e3518b859cefdb06835aadf168e2d192b3e81e0
- Automatic start ISO/epoch: 2026-10-28T02:15:55.683+07:00 / 1793128555683
- Frozen SR objective: []

## Objective
Use the frozen #404040 background only for the three standalone header capture surfaces. Preserve the full application black background, typography, node structure and all behavior. Rebuild and compare native 390x80 header crops.

## Mandatory boundaries
Fix only this evidenced defect in ['finalsource/fe/src/pages/preview.css']. Preserve business behavior, authorization, API, schema, environment secrets, unrelated UI and volumes. Do not modify the immutable UC/dataset or weaken Prompt E. No tests/test cases. Preserve first_pass_security.

## Completion
Rebuild current source, rerun the exposing non-test check and smallest related runtime/visual evidence. Capture the dedicated end timestamp and append one repair record through audit-generation-metrics. Report unresolved evidence honestly.
