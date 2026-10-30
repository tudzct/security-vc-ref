# repair-005: Align safe roster rejection logging and its event documentation for SR-UC-08-A09-03: label only GET participants as participants.list and document the actual generic validation/rejection event. Preserve all wire response semantics and never log cursor/token/payload data.

## Run context
- UC-08 — View Session Participants; run 100ms-uc08-20261029-01-r1.
- Approved parent: docs/02-construction/coding-prompts/UC-08-security-coding-prompt.md.
- Category/trigger: security/security_review.
- Requested model: gpt-6.1-sol, high, standard; effective model/snapshot/tokens not exposed by desktop runner.
- Error evidence: docs/03-audit/UC-08/log-event-review.json.
- Fingerprint: roster-rejection-operation-documentation-mismatch.
- Source revision before: sha256:be66fb4473bd5ad8d102130b4f6d6122475a6e0e2dba9189e8d8eeaac1f0d14d.
- Start: 2026-10-29T18:28:31.021+07:00 / 1793273311022.
- Timing: system_timestamp_delta.

## Objective
Align safe roster rejection logging and its event documentation for SR-UC-08-A09-03: label only GET participants as participants.list and document the actual generic validation/rejection event. Preserve all wire response semantics and never log cursor/token/payload data.

## Boundaries
Inspect the exact evidenced source and make the smallest correction for this fingerprint. Preserve approved behavior, authorization, ownership, API, schema, assets, unrelated changes and frozen first-pass scoring. Do not weaken compiler/security rules or add dependencies. Do not combine unrelated defects. No functional tests/test cases; rerun only the relevant permitted build/lint/runtime/visual check. Any distinct remaining defect requires a new repair ID.

## Evidence and completion
Retain before/after evidence under docs/03-audit/UC-08 and append dedicated end timestamp, model provenance, changed paths, outcome and re-assessment in the canonical current run.
