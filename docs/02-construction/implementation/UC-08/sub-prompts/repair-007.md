# repair-007: Restore the missing 16:9 intrinsic aspect ratio for desktop Tile/01 and its Aspect Ratio child in the captured conferencing and PiP layouts. Preserve explicit frame heights, all assets and already-correct Video Tile behavior; exclude header font rendering.

## Run context
- UC-08 — View Session Participants; run 100ms-uc08-20261029-01-r1.
- Approved parent: docs/02-construction/coding-prompts/UC-08-security-coding-prompt.md.
- Category/trigger: ui/ui_review.
- Requested model: gpt-6.1-sol, high, standard; effective model/snapshot/tokens not exposed by desktop runner.
- Error evidence: docs/03-audit/UC-08/visual-first-comparison.json.
- Fingerprint: captured-tile-aspect-ratio-collapse.
- Source revision before: sha256:be32c42126bab36cfc8f9675b959aefcf82a2eac67364e1854b0c7d071e7b767.
- Start: 2026-10-29T18:36:47.700+07:00 / 1793273807700.
- Timing: system_timestamp_delta.

## Objective
Restore the missing 16:9 intrinsic aspect ratio for desktop Tile/01 and its Aspect Ratio child in the captured conferencing and PiP layouts. Preserve explicit frame heights, all assets and already-correct Video Tile behavior; exclude header font rendering.

## Boundaries
Inspect the exact evidenced source and make the smallest correction for this fingerprint. Preserve approved behavior, authorization, ownership, API, schema, assets, unrelated changes and frozen first-pass scoring. Do not weaken compiler/security rules or add dependencies. Do not combine unrelated defects. No functional tests/test cases; rerun only the relevant permitted build/lint/runtime/visual check. Any distinct remaining defect requires a new repair ID.

## Evidence and completion
Retain before/after evidence under docs/03-audit/UC-08 and append dedicated end timestamp, model provenance, changed paths, outcome and re-assessment in the canonical current run.
