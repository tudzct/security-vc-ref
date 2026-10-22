# Bug-fixing Sub-prompt

## Run context

- UC `UC-003`; `repair-005`; `technical / lint`; parent `docs/02-construction/coding-prompts/UC-003-security-coding-prompt.md`
- Model `gpt-5.6-sol`, `medium`, `standard`; effective telemetry unavailable
- Evidence/fingerprint: unused `Column` import in `auth-rate-limit-subject.entity.ts` / `be-lint:unused-column-import`
- Requirements: none
- Source before: `sha256:1240b058d1eff25b2e2655863d2de4ba5252bc3c6ae3695c27c229e67ec4ea20`
- Start: `2026-10-20T08:27:54.893+07:00` / `1792459674893`

## Objective and boundaries

Remove only the unused import. No behavior, schema, API, auth, tests, or unrelated edits. Rerun backend lint and append telemetry.
