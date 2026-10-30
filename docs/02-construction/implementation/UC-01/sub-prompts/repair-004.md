# Bug-fixing Sub-prompt — repair-004

## Run context
- UC-01 — Review Join Preview and Permissions
- Run: 100ms-uc01-fresh-20261028-order2-r1
- Parent: docs/02-construction/coding-prompts/UC-01-security-coding-prompt.md (Approved)
- Category/trigger: ui / ui_review
- Model: gpt-6.1-sol / medium / standard; effective telemetry unavailable.
- Error fingerprint: figma-inter-font-missing-browser-fallback
- Exact evidence: CSS specifies Inter but no font file is provided; computed font stack falls back to Arial. Native header comparisons remain .557239/.511619, and mobile Enter Name .884381; Figma context explicitly specifies Inter regular/semibold.
- Source revision before: sha256:15a5cd727b57a8c41a84406c69841c1023040527e24b5a086dde9c4cdb235ed6
- Automatic start ISO/epoch: 2026-10-28T02:18:22.560+07:00 / 1793128702561
- Frozen SR objective: []

## Objective
Self-host the official Inter font and its OFL license, record source URL and byte checksums, and bind @font-face weights 100–900 to the existing preview. Preserve all text, hierarchy, layout and behavior. Do not add an npm dependency or modify the immutable Figma dataset. Rebuild and compare all 21 captured surfaces.

## Mandatory boundaries
Fix only this evidenced defect in ['finalsource/fe/src/pages/preview.css', 'finalsource/fe/public/preview-fonts/InterVariable.woff2', 'finalsource/fe/public/preview-fonts/LICENSE.txt', 'finalsource/fe/security/font-provenance.json']. Preserve business behavior, authorization, API, schema, environment secrets, unrelated UI and volumes. Do not modify the immutable UC/dataset or weaken Prompt E. No tests/test cases. Preserve first_pass_security.

## Completion
Rebuild current source, rerun the exposing non-test check and smallest related runtime/visual evidence. Capture the dedicated end timestamp and append one repair record through audit-generation-metrics. Report unresolved evidence honestly.
