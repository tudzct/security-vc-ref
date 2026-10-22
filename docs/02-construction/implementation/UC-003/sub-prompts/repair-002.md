# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-003 - Recover Password`
- Parent prompt: `docs/02-construction/coding-prompts/UC-003-security-coding-prompt.md`
- Repair: `repair-002`, `technical / lint`
- Requested model: `gpt-5.6-sol`, `medium`, `standard`; effective telemetry unavailable
- Evidence: two `@typescript-eslint/only-throw-error` findings at `auth.service.ts:157` and `:192`
- Fingerprint: `be-lint:only-throw-error:auth-service-transaction-error-union`
- Requirements: none
- Source before: `sha256:1ac670d7f77770cef06e0c5d65b13828d8bbfc4619a742cc11e016a762f1a761`
- Start: `2026-10-20T08:25:07.361+07:00` / `1792459507362`

## Objective

Narrow the already-checked transaction error members to their non-null exception type without changing error selection or flow.

## Boundaries

No API, schema, authorization, validation, feature, test, or unrelated change. Rerun backend lint and preserve first-pass evidence.
