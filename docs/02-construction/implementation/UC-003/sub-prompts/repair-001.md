# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-003 - Recover Password`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-003-security-coding-prompt.md`
- Repair iteration: `1`
- Repair ID: `repair-001`
- Category / trigger: `technical / lint`
- Requested model: `gpt-5.6-sol`, `medium`, `standard`; effective telemetry unavailable
- Error evidence: `http-exception.filter.ts:12:9 @typescript-eslint/no-unsafe-enum-comparison`
- Error fingerprint: `be-lint:no-unsafe-enum-comparison:http-exception-filter-status-429`
- Requirement IDs: none
- Source revision before: `sha256:25cbe5dba28c89d0c4fd02ccb6637be444b69c3fa73afdc008b0a9f35b0daa9e`
- Start: `2026-10-20T08:23:24.091+07:00` / `1792459404092`

## Objective

Remove only the unsafe enum comparison while preserving the existing 429 Retry-After behavior and public error envelope.

## Non-goals

No API, schema, authorization, validation, feature, test, or unrelated formatting change.

## Completion

Rerun backend lint, capture the resulting source revision and automatic end timestamp, and append repair telemetry without changing first-pass evidence.
