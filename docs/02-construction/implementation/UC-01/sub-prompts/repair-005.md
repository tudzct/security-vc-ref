# Bug-fixing Sub-prompt — repair-005

## Run context
- UC-01 — Review Join Preview and Permissions
- Run: 100ms-uc01-fresh-20261028-order2-r1
- Parent: docs/02-construction/coding-prompts/UC-01-security-coding-prompt.md (Approved)
- Category/trigger: ui / ui_review
- Model: gpt-6.1-sol / medium / standard; effective telemetry unavailable.
- Error fingerprint: header-css-border-added-to-figma-padding-2px
- Exact evidence: Frozen header glyphs start at x=24; rendered glyphs start x=26. Captured CSS has border-left:2px plus padding-left:24px, while Figma's 24px inset includes its border. Edge alignment diagnostic consistently identifies -2px displacement for all header lines.
- Source revision before: sha256:a78e49a1114ec601bf730b0ec77ecb4bb3b07e222a8c1609ad6a5f03dc98d010
- Automatic start ISO/epoch: 2026-10-28T02:24:31.479+07:00 / 1793129071479
- Frozen SR objective: []

## Objective
Compensate the 2px CSS border in only the three standalone header components, so their text begins at the frozen x=24 coordinate. Preserve 2px border, native text, Inter font, background and all application screens. Rebuild and compare the native 390x80 header crops without rescaling.

## Mandatory boundaries
Fix only this evidenced defect in ['finalsource/fe/src/pages/preview.css']. Preserve business behavior, authorization, API, schema, environment secrets, unrelated UI and volumes. Do not modify the immutable UC/dataset or weaken Prompt E. No tests/test cases. Preserve first_pass_security.

## Completion
Rebuild current source, rerun the exposing non-test check and smallest related runtime/visual evidence. Capture the dedicated end timestamp and append one repair record through audit-generation-metrics. Report unresolved evidence honestly.
