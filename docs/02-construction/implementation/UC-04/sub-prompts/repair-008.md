# repair-008: Accept the pinned MediaMTX optional bounded userAgent field in the private media-auth DTO; logs show 400 property userAgent should not exist, preventing provider cleanup. Keep strict whitelist and all authentication checks.

UC-04; run 100ms-uc04-20261028-01-r1. Parent docs/02-construction/coding-prompts/UC-04-security-coding-prompt.md (Approved).
Category/trigger: technical/runtime. Fingerprint: provider-auth-useragent-wire-compatibility.
Before revision: sha256:d553c5b92109a28489a1c32f8467ba1470b2760101e4f5e21bd50aeeccb5bc2c. Requirements: Runtime checkpoint.
Evidence: current UC-04 audit/source findings.
Model requested: gpt-6.1-sol, high/standard; effective telemetry unavailable.
Automatic start: 2026-10-28T16:52:11.380+07:00, epoch 1793181131381.

Fix only: Accept the pinned MediaMTX optional bounded userAgent field in the private media-auth DTO; logs show 400 property userAgent should not exist, preventing provider cleanup. Keep strict whitelist and all authentication checks.

Change only finalsource/be/src/modules/streams/stream.dto.ts. Preserve approved API, authorization, schema and behavior, immutable inputs, first-pass evidence and unrelated work. No tests/test cases/scanners. Stop for any material contract decision. Validate corrected source/configuration; record end timestamps and append this repair to canonical audit.
