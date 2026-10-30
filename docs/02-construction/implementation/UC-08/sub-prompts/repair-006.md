# repair-006: Translate only captured opacity-24 and opacity-48 utility values unsupported by Tailwind 3 into equivalent arbitrary opacity values, preserving backdrop transparency and all captured nodes/assets. Exclude tile aspect ratio and header font defects.

## Run context
- UC-08 — View Session Participants; run 100ms-uc08-20261029-01-r1.
- Approved parent: docs/02-construction/coding-prompts/UC-08-security-coding-prompt.md.
- Category/trigger: ui/ui_review.
- Requested model: gpt-6.1-sol, high, standard; effective model/snapshot/tokens not exposed by desktop runner.
- Error evidence: docs/03-audit/UC-08/opacity-review.json.
- Fingerprint: captured-nonstandard-opacity-modifiers.
- Source revision before: sha256:58af67877cfb11cd13ad9f0a1d2b32dbe32eeb311887e7c86e784edc83cf22d8.
- Start: 2026-10-29T18:34:54.477+07:00 / 1793273694477.
- Timing: system_timestamp_delta.

## Objective
Translate only captured opacity-24 and opacity-48 utility values unsupported by Tailwind 3 into equivalent arbitrary opacity values, preserving backdrop transparency and all captured nodes/assets. Exclude tile aspect ratio and header font defects.

## Boundaries
Inspect the exact evidenced source and make the smallest correction for this fingerprint. Preserve approved behavior, authorization, ownership, API, schema, assets, unrelated changes and frozen first-pass scoring. Do not weaken compiler/security rules or add dependencies. Do not combine unrelated defects. No functional tests/test cases; rerun only the relevant permitted build/lint/runtime/visual check. Any distinct remaining defect requires a new repair ID.

## Evidence and completion
Retain before/after evidence under docs/03-audit/UC-08 and append dedicated end timestamp, model provenance, changed paths, outcome and re-assessment in the canonical current run.
