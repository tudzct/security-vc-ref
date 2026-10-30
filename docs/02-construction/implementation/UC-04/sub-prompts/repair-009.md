# repair-009: Implement the researcher-approved message-signature-proposal.json: Ed25519 command proof, timestamp and JWT public-key binding, non-extractable memory-only frontend key, local issuer integration; preserve domain/API body/response/schema. Validate signed/unsigned/tampered/replay branches in Docker, no tests.

UC-04; run 100ms-uc04-20261028-01-r1. Parent docs/02-construction/coding-prompts/UC-04-security-coding-prompt.md (Approved).
Category/trigger: security/security_review. Fingerprint: browser-stop-message-signature-missing.
Before revision: sha256:75acfd679f868c093ef34326f37ccb15bf067288f04b0abc6e1a05c03a635571. Requirements: SR-UC-04-A08-02.
Evidence: current UC-04 audit/source findings.
Model requested: gpt-6.1-sol, high/standard; effective telemetry unavailable.
Automatic start: 2026-10-28T17:01:58.086+07:00, epoch 1793181718086.

Fix only: Implement the researcher-approved message-signature-proposal.json: Ed25519 command proof, timestamp and JWT public-key binding, non-extractable memory-only frontend key, local issuer integration; preserve domain/API body/response/schema. Validate signed/unsigned/tampered/replay branches in Docker, no tests.

Change only finalsource/be/src/modules/sessions/session-auth.guard.ts, finalsource/be/src/modules/streams/stop-message.service.ts, finalsource/be/src/modules/streams/streams.controller.ts, finalsource/be/src/modules/streams/streams.module.ts, finalsource/be/src/main.ts, finalsource/fe/src/api/sessionAccess.ts, finalsource/fe/src/api/streamApi.ts, finalsource/deployment/provision.mjs, finalsource/deployment/security-decisions.json, finalsource/deployment/component-inventory.json. Preserve approved API, authorization, schema and behavior, immutable inputs, first-pass evidence and unrelated work. No tests/test cases/scanners. Stop for any material contract decision. Validate corrected source/configuration; record end timestamps and append this repair to canonical audit.
