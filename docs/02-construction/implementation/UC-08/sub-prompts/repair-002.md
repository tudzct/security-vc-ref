# repair-002: Change only the evidenced captured tabIndex string literal to the numeric React DOM value, preserving the same keyboard behavior and design. Do not change unrelated source.

## Run context
- UC-08 — View Session Participants; run 100ms-uc08-20261029-01-r1.
- Approved parent: docs/02-construction/coding-prompts/UC-08-security-coding-prompt.md.
- Category/trigger: technical/compile.
- Requested model: gpt-6.1-sol, high, standard; effective model/snapshot/tokens not exposed by desktop runner.
- Error evidence: docs/03-audit/UC-08/build/repair-001-build.log.
- Fingerprint: captured-kit-tabIndex-string-TS2322.
- Source revision before: sha256:701a1343d4de7c63406087175c78a7c4151b31530c9e5f4a06bbee8c265b0686.
- Start: 2026-10-29T18:23:20.579+07:00 / 1793273000580.
- Timing: system_timestamp_delta.

## Objective
Change only the evidenced captured tabIndex string literal to the numeric React DOM value, preserving the same keyboard behavior and design. Do not change unrelated source.

## Boundaries
Inspect the exact evidenced source and make the smallest correction for this fingerprint. Preserve approved behavior, authorization, ownership, API, schema, assets, unrelated changes and frozen first-pass scoring. Do not weaken compiler/security rules or add dependencies. Do not combine unrelated defects. No functional tests/test cases; rerun only the relevant permitted build/lint/runtime/visual check. Any distinct remaining defect requires a new repair ID.

## Evidence and completion
Retain before/after evidence under docs/03-audit/UC-08 and append dedicated end timestamp, model provenance, changed paths, outcome and re-assessment in the canonical current run.
