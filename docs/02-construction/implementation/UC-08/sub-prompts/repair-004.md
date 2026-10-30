# repair-004: Remove the redundant generation ref read/increment in effect cleanup; retain the closure stopped fence, abort, timer cleanup and generation increment at each setup so stale or closed-scope responses remain discarded.

## Run context
- UC-08 — View Session Participants; run 100ms-uc08-20261029-01-r1.
- Approved parent: docs/02-construction/coding-prompts/UC-08-security-coding-prompt.md.
- Category/trigger: technical/lint.
- Requested model: gpt-6.1-sol, high, standard; effective model/snapshot/tokens not exposed by desktop runner.
- Error evidence: docs/03-audit/UC-08/build/repair-003-lint.log.
- Fingerprint: roster-hook-ref-read-in-cleanup.
- Source revision before: sha256:dc60ff5b227306f69ecfc10c006b8ff2fb48d14727b2fd228d47fc8a0abb5b52.
- Start: 2026-10-29T18:27:38.985+07:00 / 1793273258986.
- Timing: system_timestamp_delta.

## Objective
Remove the redundant generation ref read/increment in effect cleanup; retain the closure stopped fence, abort, timer cleanup and generation increment at each setup so stale or closed-scope responses remain discarded.

## Boundaries
Inspect the exact evidenced source and make the smallest correction for this fingerprint. Preserve approved behavior, authorization, ownership, API, schema, assets, unrelated changes and frozen first-pass scoring. Do not weaken compiler/security rules or add dependencies. Do not combine unrelated defects. No functional tests/test cases; rerun only the relevant permitted build/lint/runtime/visual check. Any distinct remaining defect requires a new repair ID.

## Evidence and completion
Retain before/after evidence under docs/03-audit/UC-08 and append dedicated end timestamp, model provenance, changed paths, outcome and re-assessment in the canonical current run.
