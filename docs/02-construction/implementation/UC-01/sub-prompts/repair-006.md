# Bug-fixing Sub-prompt — repair-006

## Run context
- UC-01 — Review Join Preview and Permissions
- Run: 100ms-uc01-fresh-20261028-order2-r1
- Parent: docs/02-construction/coding-prompts/UC-01-security-coding-prompt.md (Approved)
- Category/trigger: ui / ui_review
- Model: gpt-6.1-sol / medium / standard; effective telemetry unavailable.
- Error fingerprint: captured-ios-keyboard-font-family-literal-falls-back-to-serif
- Exact evidence: Frame6066_89024.tsx contains font-['SF_Pro_Display:Regular'] and font-['SF_Pro_Text:Regular']; these Figma style names are not installed CSS family names and fall back to serif glyphs. The native PNG comparison passes .90 but the key glyph shapes still visibly differ from the frozen iOS keyboard.
- Source revision before: sha256:e14c84a023ca3a5a1ad8b2981f0b88ce299bdb5f1fd2c087a9e9c8964ddc0c8f
- Automatic start ISO/epoch: 2026-10-28T02:33:57.020+07:00 / 1793129637021
- Frozen SR objective: []

## Objective
Map only the captured iOS keyboard's SF Pro style-name classes to the existing native system sans-serif stack (-apple-system/BlinkMacSystemFont), keeping all key labels, weights, geometry and UC behavior. Do not distribute Apple fonts, add dependencies or change the normal browser keyboard. Rebuild and compare this capture.

## Mandatory boundaries
Fix only this evidenced defect in ['finalsource/fe/src/pages/preview.css']. Preserve business behavior, authorization, API, schema, environment secrets, unrelated UI and volumes. Do not modify the immutable UC/dataset or weaken Prompt E. No tests/test cases. Preserve first_pass_security.

## Completion
Rebuild current source, rerun the exposing non-test check and smallest related runtime/visual evidence. Capture the dedicated end timestamp and append one repair record through audit-generation-metrics. Report unresolved evidence honestly.
