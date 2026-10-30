# repair-006 — UC-12 bounded repair

## Run context

Parent: docs/02-construction/coding-prompts/UC-12-security-coding-prompt.md
Run: 100ms-uc12-20261030-01-r1
Category / trigger: security / runtime
Requested model: gpt-6.1-sol / high / standard. Effective snapshot/effort and token telemetry unavailable.
Source before: sha256:f5b4fb1710597df82821ba0d33f7c528e8c92ed41b3a1d48205e1991f7fe0c99
Fingerprint: native-output-load-abort-not-recovered
Evidence: docs/03-audit/UC-12/output-binding-before-repair006.json: Audio native sink resolved and matched; muted Video native sink AbortError during stream attach, stale Device preferences applied notice remains visible
Automatic start: 2026-10-30T04:14:33.104+07:00 / 1793308473105

## Objective

Repair SEC-A10-02 graceful media-output failure handling: observe only audible output targets after metadata/playing/volume lifecycle events, allow bounded retry after source-load AbortError, retain safe failure reporting for actual output errors, and give errors precedence over stale success notices. Preserve selected preferences, device permissions, API/schema/ownership and muted camera preview behavior. Rebuild Docker and verify native output on a zero-volume audio element using the actual acquired microphone stream without recording.

## Boundaries

Apply the smallest correction for this evidenced defect. Preserve approved API, ownership, schema, business behavior, security controls and unrelated source. Do not create or run tests/test cases. Re-run only relevant non-test checks; capture end timing and append repair telemetry before reassessment.
