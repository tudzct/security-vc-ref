# Bug-fixing Sub-prompt

## Run context

- UC `UC-003`; `repair-006`; `technical / lint`; parent `docs/02-construction/coding-prompts/UC-003-security-coding-prompt.md`
- Model `gpt-5.6-sol`, `medium`, `standard`; effective telemetry unavailable
- Evidence/fingerprint: `password-recovery.service.ts:192 @typescript-eslint/only-throw-error` / `be-lint:recovery-transaction-error-union`
- Requirements: none
- Source before: `sha256:24ab72e3c16ea854ee20e7a0408d6f0972b083c39521c78702088c2f4684823b`
- Start: `2026-10-20T08:28:43.264+07:00` / `1792459723265`

## Objective and boundaries

Narrow the already-checked recovery transaction error member to its non-null exception type. Preserve all atomic reset/error behavior; no API, schema, auth, tests, or unrelated edits. Rerun backend lint/build and append telemetry.
