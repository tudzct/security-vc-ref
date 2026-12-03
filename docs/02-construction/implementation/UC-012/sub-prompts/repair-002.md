# Bug-fixing Sub-prompt

## Run context

- Use case: UC-012 — Change Password While Signed In
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-012-security-coding-prompt.md`
- Repair iteration: 2
- Repair ID and sub-prompt path: `repair-002 / docs/02-construction/implementation/UC-012/sub-prompts/repair-002.md`
- Category / trigger: SECURITY / SECURITY_REVIEW
- Repair model: requested `gpt-5.6-luna`, reasoning `medium`, mode `standard`; effective model telemetry unavailable.
- Error source: security review
- Error evidence: `SR-UC-012-A04-06` was recorded `not_evaluable` because the study assessment lacked an explicit password-hash workload baseline and target-runtime timing evidence. Source uses `bcrypt.hash(..., 12)`.
- Error fingerprint: `UC012-SEC-A04-06-workload-baseline-evidence`
- Expected behavior / requirement ID: `SR-UC-012-A04-06` (CWE-916)
- Source revision before review: `sha256:bec075aa6acd04c7a93a7fadb433f8c69cc8ad8f7606ee4da3b1582f2a2ec170`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start: `2026-12-04T01:37:10.401+07:00 / 1796323030401`
- Automatic end: `2026-12-04T01:37:39.521+07:00 / 1796323059522`
- OWASP baseline: bcrypt cost >= 10; general hash-time guidance < 1 second.
- Target Docker result: 3 synthetic samples at cost 12; median 228.777 ms, max 233.999 ms.
- Source revision after review: unchanged at `sha256:bec075aa6acd04c7a93a7fadb433f8c69cc8ad8f7606ee4da3b1582f2a2ec170`.

## Objective

Assess the already implemented bcrypt work factor against OWASP's published minimum and general hash-time guidance, and record target Compose runtime evidence. Make no source changes unless the evidence disproves the current setting.

## Mandatory boundaries

- Use the current Docker Compose backend as the target runtime.
- Use synthetic random input for timing; do not output passwords or hashes.
- Do not create or run tests or test cases.
- Do not change source, authorization, schema, APIs, or behavior.

## Required completion

Record the official baseline, measured runtime evidence, source revision and resulting SR status in the canonical audit. Capture the automatic end timestamp before appending repair telemetry.
