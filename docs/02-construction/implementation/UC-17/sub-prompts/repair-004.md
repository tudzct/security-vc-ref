# UC-17 repair-004

## Run context
Parent: docs/02-construction/coding-prompts/UC-17-security-coding-prompt.md
Run: 100ms-uc17-20261031-01-r1
Category/trigger: ui/runtime
Fingerprint: leave-trigger-obscured-by-participants
Evidence: docs/03-audit/UC-17/repair-004-before.json and screenshots/runtime-blocked.png: Participants portal covers the Leave button; real click times out.
Affected IDs: 
Before revision: sha256:65df225f3c4a5c6a58861f51c8bc67ea162637b41a3490457b4b08ed630f4dc4
Timing: system_timestamp_delta; automatic start 2026-10-31T01:32:30.042+07:00 / 1793385150042
Requested model: gpt-6.1-sol, high, standard; effective runtime telemetry unavailable.

## Objective
Move only the Leave trigger above the existing footer control row on desktop/mobile, retaining captured tokens and all existing controls.

## Boundaries
Fix only this evidenced defect using affected React/Nest skill conventions. Preserve approved behavior, ownership, API, schema, immutable first-pass evidence and unrelated source. Do not add dependencies, tests/test cases or scanner execution. Stop for any newly required material decision.

## Completion
Rerun the relevant permitted build/lint/runtime check, capture this repair's end timestamp and source hash, append audit telemetry and recalculate persisted metrics.
