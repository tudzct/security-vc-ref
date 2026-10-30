# repair-007: Make STOP first response and replay use identical deterministic JSON member order; runtime observed deep-equal envelopes but unequal serialized bytes after MySQL JSON normalization. Preserve body/status/receipt schema and all domain behavior.

UC-04; run 100ms-uc04-20261028-01-r1. Parent docs/02-construction/coding-prompts/UC-04-security-coding-prompt.md (Approved).
Category/trigger: flow/runtime. Fingerprint: stop-replay-json-member-order.
Before revision: sha256:ec6259bef616896aa4f92ef5ea3e4a8cd5af90aac17c480665f78a1df91b026e. Requirements: Runtime checkpoint.
Evidence: current UC-04 audit/source findings.
Model requested: gpt-6.1-sol, high/standard; effective telemetry unavailable.
Automatic start: 2026-10-28T16:49:50.170+07:00, epoch 1793180990171.

Fix only: Make STOP first response and replay use identical deterministic JSON member order; runtime observed deep-equal envelopes but unequal serialized bytes after MySQL JSON normalization. Preserve body/status/receipt schema and all domain behavior.

Change only finalsource/be/src/modules/streams/stream-stops.service.ts. Preserve approved API, authorization, schema and behavior, immutable inputs, first-pass evidence and unrelated work. No tests/test cases/scanners. Stop for any material contract decision. Validate corrected source/configuration; record end timestamps and append this repair to canonical audit.
