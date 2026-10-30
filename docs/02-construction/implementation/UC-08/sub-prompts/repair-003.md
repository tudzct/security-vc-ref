# repair-003: Remove only the no-useless-escape backslashes before hyphens in captured JSX JavaScript string literals, preserving their evaluated strings and all visible nodes/assets. Exclude the distinct hook-ref cleanup warning.

## Run context
- UC-08 — View Session Participants; run 100ms-uc08-20261029-01-r1.
- Approved parent: docs/02-construction/coding-prompts/UC-08-security-coding-prompt.md.
- Category/trigger: technical/lint.
- Requested model: gpt-6.1-sol, high, standard; effective model/snapshot/tokens not exposed by desktop runner.
- Error evidence: docs/03-audit/UC-08/build/frontend-lint.log.
- Fingerprint: captured-variable-hyphen-useless-escape.
- Source revision before: sha256:72537363b5a9906b0b1b9be65d767a85e2ee36d832d6f55e61d40d108a4cc507.
- Start: 2026-10-29T18:26:41.835+07:00 / 1793273201836.
- Timing: system_timestamp_delta.

## Objective
Remove only the no-useless-escape backslashes before hyphens in captured JSX JavaScript string literals, preserving their evaluated strings and all visible nodes/assets. Exclude the distinct hook-ref cleanup warning.

## Boundaries
Inspect the exact evidenced source and make the smallest correction for this fingerprint. Preserve approved behavior, authorization, ownership, API, schema, assets, unrelated changes and frozen first-pass scoring. Do not weaken compiler/security rules or add dependencies. Do not combine unrelated defects. No functional tests/test cases; rerun only the relevant permitted build/lint/runtime/visual check. Any distinct remaining defect requires a new repair ID.

## Evidence and completion
Retain before/after evidence under docs/03-audit/UC-08 and append dedicated end timestamp, model provenance, changed paths, outcome and re-assessment in the canonical current run.
