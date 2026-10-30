# repair-001 — UC-12 bounded repair

## Run context

Parent: docs/02-construction/coding-prompts/UC-12-security-coding-prompt.md
Run: 100ms-uc12-20261030-01-r1
Category / trigger: technical / lint
Requested model: gpt-6.1-sol / high / standard. Effective snapshot/effort and token telemetry unavailable.
Source before: sha256:3bcf01da83a6658ee649210d6eba34461dd152d5cb243ee1d5d9b469efdf2fe9
Fingerprint: device-settings-eslint-expressions-and-effect-cleanup
Evidence: docs/03-audit/UC-12/first-pass-build.json: two no-unused-expressions errors at lines28/87 and effect cleanup ref warning at line42
Automatic start: 2026-10-30T03:49:45.950+07:00 / 1793306985950

## Objective

Replace expression-only focus restoration with explicit if statements and use the effect captured epoch ticket in cleanup. Preserve lifecycle fencing and UI behavior; rerun FE lint in Docker.

## Boundaries

Apply the smallest correction for this evidenced defect. Preserve approved API, ownership, schema, business behavior, security controls and unrelated source. Do not create or run tests/test cases. Re-run only relevant non-test checks; capture end timing and append repair telemetry before reassessment.
