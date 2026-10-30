# repair-006: Refresh the component inventory from current local image IDs/package metadata and retained lockfiles, without source upload or a vulnerability scanner.

UC-04; run 100ms-uc04-20261028-01-r1. Parent docs/02-construction/coding-prompts/UC-04-security-coding-prompt.md (Approved).
Category/trigger: security/security_review. Fingerprint: stale-current-runtime-inventory.
Before revision: sha256:070fba1fbf5dec70ab97587a0b4640b664f951fe70a0483a5beab07b2d8d3663. Requirements: SR-UC-04-A03-02.
Evidence: current UC-04 audit/source findings.
Model requested: gpt-6.1-sol, high/standard; effective telemetry unavailable.
Automatic start: 2026-10-28T16:47:07.274+07:00, epoch 1793180827274.

Fix only: Refresh the component inventory from current local image IDs/package metadata and retained lockfiles, without source upload or a vulnerability scanner.

Change only finalsource/deployment/component-inventory.json. Preserve approved API, authorization, schema and behavior, immutable inputs, first-pass evidence and unrelated work. No tests/test cases/scanners. Stop for any material contract decision. Validate corrected source/configuration; record end timestamps and append this repair to canonical audit.
