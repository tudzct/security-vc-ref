# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-003 - Recover Password`; repair `repair-003`; `technical / lint`
- Parent: `docs/02-construction/coding-prompts/UC-003-security-coding-prompt.md`
- Model: `gpt-5.6-sol`, `medium`, `standard`; effective telemetry unavailable
- Evidence: `login.dto.ts` has one unused validation argument and one unsafe transform return
- Fingerprint: `be-lint:login-dto-callback-typing`
- Requirements: none
- Source before: `sha256:e07f4915104e2e4800a7dd37e35e64d09725c4fc2e007decdc78bbf912313643`
- Start: `2026-10-20T08:26:09.369+07:00` / `1792459569370`

## Objective and boundaries

Correct only callback signatures/types without changing transformation or password validation behavior. No API, schema, auth, feature, tests, or unrelated change. Rerun backend lint and append telemetry.
