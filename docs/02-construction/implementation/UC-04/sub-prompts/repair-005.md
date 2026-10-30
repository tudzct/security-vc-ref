# repair-005: Document approved TLS/DTLS/SRTP cipher and mode policy, enforce explicit configurable TLS allowlists and verify current service negotiation. Keep control unmet until peer evidence is collected.

UC-04; run 100ms-uc04-20261028-01-r1. Parent docs/02-construction/coding-prompts/UC-04-security-coding-prompt.md (Approved).
Category/trigger: security/security_review. Fingerprint: encrypted-boundary-cipher-evidence.
Before revision: sha256:9fe19e2d130c65a9aa5b5081c122c9d95b6d67754c96862277cd8122bb3f2f8d. Requirements: SR-UC-04-A04-02.
Evidence: current UC-04 audit/source findings.
Model requested: gpt-6.1-sol, high/standard; effective telemetry unavailable.
Automatic start: 2026-10-28T16:43:34.064+07:00, epoch 1793180614064.

Fix only: Document approved TLS/DTLS/SRTP cipher and mode policy, enforce explicit configurable TLS allowlists and verify current service negotiation. Keep control unmet until peer evidence is collected.

Change only finalsource/be/src/main.ts, finalsource/be/src/modules/streams/provider-observer.ts, finalsource/be/src/database/database.module.ts, finalsource/provider/server.mjs, finalsource/fe/nginx.conf, finalsource/deployment/security-decisions.json. Preserve approved API, authorization, schema and behavior, immutable inputs, first-pass evidence and unrelated work. No tests/test cases/scanners. Stop for any material contract decision. Validate corrected source/configuration; record end timestamps and append this repair to canonical audit.
