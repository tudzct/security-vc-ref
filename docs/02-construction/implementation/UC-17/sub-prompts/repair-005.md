# UC-17 repair-005

## Run context
Parent: docs/02-construction/coding-prompts/UC-17-security-coding-prompt.md
Run: 100ms-uc17-20261031-01-r1
Category/trigger: flow/flow_review
Fingerprint: preview-joined-surface-missing-leave
Evidence: PreviewPage.tsx lines81-98 renders joined-session after join; router wraps only /session,/watch,/broadcast, so approved joined-interface trigger is missing on /preview.
Affected IDs: 
Before revision: sha256:03812441a536bf79e31f153385ae3c4a6abc94e96fff70da981a54c4e223a8ea
Timing: system_timestamp_delta; automatic start 2026-10-31T01:41:01.125+07:00 / 1793385661126
Requested model: gpt-6.1-sol, high, standard; effective runtime telemetry unavailable.

## Objective
Wrap /preview in the same Leave boundary, gated by its actual joined-session surface; unmount the whole page after committed success to release preview-owned media.

## Boundaries
Fix only this evidenced defect using affected React/Nest skill conventions. Preserve approved behavior, ownership, API, schema, immutable first-pass evidence and unrelated source. Do not add dependencies, tests/test cases or scanner execution. Stop for any newly required material decision.

## Completion
Rerun the relevant permitted build/lint/runtime check, capture this repair's end timestamp and source hash, append audit telemetry and recalculate persisted metrics.
