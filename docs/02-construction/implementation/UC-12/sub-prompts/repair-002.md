# repair-002 — UC-12 bounded repair

## Run context

Parent: docs/02-construction/coding-prompts/UC-12-security-coding-prompt.md
Run: 100ms-uc12-20261030-01-r1
Category / trigger: flow / flow_review
Requested model: gpt-6.1-sol / high / standard. Effective snapshot/effort and token telemetry unavailable.
Source before: sha256:48fa82444d0950fce1d1f5c20efb60a7ca25cfc636d8db2fbb91e443e89f9873
Fingerprint: conference-stale-no-track-copy-after-device-application
Evidence: finalsource/fe/src/pages/ConferencePage.tsx: self tile always says No video track is attached to this roster view even with deviceStream present
Automatic start: 2026-10-30T03:50:24.209+07:00 / 1793307024209

## Objective

Render the no-track placeholder only when no live enabled device camera is attached, and make the stage positioning contain the actual preview. Preserve membership, media flags, API and unrelated controls.

## Boundaries

Apply the smallest correction for this evidenced defect. Preserve approved API, ownership, schema, business behavior, security controls and unrelated source. Do not create or run tests/test cases. Re-run only relevant non-test checks; capture end timing and append repair telemetry before reassessment.
