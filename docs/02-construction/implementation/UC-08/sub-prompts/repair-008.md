# repair-008: Correct the evidenced captured inside-stroke box model: preserve Tile/01 outer flex dimensions with an overlaid inside border, and move PiP instance-table dashed strokes out of layout flow. Use the validated narrow CSS candidate only, preserving image assets, natural frame dimensions and all nodes. This resolves the remaining geometry discrepancy after repair-007.

## Run context
- UC-08 — View Session Participants; run 100ms-uc08-20261029-01-r1.
- Approved parent: docs/02-construction/coding-prompts/UC-08-security-coding-prompt.md.
- Category/trigger: ui/ui_review.
- Requested model: gpt-6.1-sol, high, standard; effective model/snapshot/tokens not exposed by desktop runner.
- Error evidence: docs/03-audit/UC-08/inside-stroke-diagnostics.json.
- Fingerprint: captured-inside-stroke-flex-box-model.
- Source revision before: sha256:306c9c6b99de8bc86297c31b2f113c4be1824f7d085b57d34f2b5db463677ef7.
- Start: 2026-10-29T18:45:32.824+07:00 / 1793274332825.
- Timing: system_timestamp_delta.

## Objective
Correct the evidenced captured inside-stroke box model: preserve Tile/01 outer flex dimensions with an overlaid inside border, and move PiP instance-table dashed strokes out of layout flow. Use the validated narrow CSS candidate only, preserving image assets, natural frame dimensions and all nodes. This resolves the remaining geometry discrepancy after repair-007.

## Boundaries
Inspect the exact evidenced source and make the smallest correction for this fingerprint. Preserve approved behavior, authorization, ownership, API, schema, assets, unrelated changes and frozen first-pass scoring. Do not weaken compiler/security rules or add dependencies. Do not combine unrelated defects. No functional tests/test cases; rerun only the relevant permitted build/lint/runtime/visual check. Any distinct remaining defect requires a new repair ID.

## Evidence and completion
Retain before/after evidence under docs/03-audit/UC-08 and append dedicated end timestamp, model provenance, changed paths, outcome and re-assessment in the canonical current run.
