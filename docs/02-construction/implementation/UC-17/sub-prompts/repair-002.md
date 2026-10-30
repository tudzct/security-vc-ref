# UC-17 repair-002

## Run context
Parent: docs/02-construction/coding-prompts/UC-17-security-coding-prompt.md
Run: 100ms-uc17-20261031-01-r1
Category/trigger: security/security_review
Fingerprint: intent-uuid-122-bits
Evidence: LeaveBoundary.tsx generates retry key via randomUUID (122 random bits).
Affected IDs: SR-UC-17-A04-04
Before revision: sha256:d592d616bcd77735c7e08b1cc246172516f0141ff2bec977c54a1c7708f02565
Timing: system_timestamp_delta; automatic start 2026-10-31T01:27:42.259+07:00 / 1793384862260
Requested model: gpt-6.1-sol, high, standard; effective runtime telemetry unavailable.

## Objective
Use the existing randomIntent 32-byte Web Crypto helper for departure retry intent; leave record UUIDs unchanged.

## Boundaries
Fix only this evidenced defect using affected React/Nest skill conventions. Preserve approved behavior, ownership, API, schema, immutable first-pass evidence and unrelated source. Do not add dependencies, tests/test cases or scanner execution. Stop for any newly required material decision.

## Completion
Rerun the relevant permitted build/lint/runtime check, capture this repair's end timestamp and source hash, append audit telemetry and recalculate persisted metrics.
