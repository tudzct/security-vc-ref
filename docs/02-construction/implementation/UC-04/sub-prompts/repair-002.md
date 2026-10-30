# repair-002: Reconcile inherited key lifecycle documentation with current shared TLS and Ed25519 implementation; do not fabricate custody/rotation history.

UC-04; run 100ms-uc04-20261028-01-r1. Parent docs/02-construction/coding-prompts/UC-04-security-coding-prompt.md (Approved).
Category/trigger: security/security_review. Fingerprint: key-policy-stale-tls-state.
Before revision: sha256:b74923011f05348cd56d7ec36382b0bc4214612339088ba83707421338fcf9e9. Requirements: SR-UC-04-A04-01.
Evidence: current UC-04 audit/source findings.
Model requested: gpt-6.1-sol, high/standard; effective telemetry unavailable.
Automatic start: 2026-10-28T16:42:33.087+07:00, epoch 1793180553087.

Fix only: Reconcile inherited key lifecycle documentation with current shared TLS and Ed25519 implementation; do not fabricate custody/rotation history.

Change only finalsource/be/security/key-management-policy.json, finalsource/deployment/security-decisions.json. Preserve approved API, authorization, schema and behavior, immutable inputs, first-pass evidence and unrelated work. No tests/test cases/scanners. Stop for any material contract decision. Validate corrected source/configuration; record end timestamps and append this repair to canonical audit.
