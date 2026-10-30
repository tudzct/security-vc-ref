# UC-17 repair-003

## Run context
Parent: docs/02-construction/coding-prompts/UC-17-security-coding-prompt.md
Run: 100ms-uc17-20261031-01-r1
Category/trigger: flow/lint
Fingerprint: mobile-leave-no-action-bindings
Evidence: Docker FE lint and tsc: MobileLeaveDialog busy/onCancel/onConfirm unused; captured menu has no bound buttons.
Affected IDs: 
Before revision: sha256:3f9de2ff4e9a1dc56cf19748abaf4dc518616ba3ef97f31f24ae3364ebbcbe1b
Timing: system_timestamp_delta; automatic start 2026-10-31T01:28:32.714+07:00 / 1793384912715
Requested model: gpt-6.1-sol, high, standard; effective runtime telemetry unavailable.

## Objective
Use the captured mobile confirmation Action Panel with its Leave button and close icon; bind confirm/cancel/busy without enabling END.

## Boundaries
Fix only this evidenced defect using affected React/Nest skill conventions. Preserve approved behavior, ownership, API, schema, immutable first-pass evidence and unrelated source. Do not add dependencies, tests/test cases or scanner execution. Stop for any newly required material decision.

## Completion
Rerun the relevant permitted build/lint/runtime check, capture this repair's end timestamp and source hash, append audit telemetry and recalculate persisted metrics.
