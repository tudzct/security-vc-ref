# Bug-fixing Sub-prompt

## Run context

- UC `UC-003 - Recover Password`; `repair-004`; `technical / lint`
- Parent prompt: `docs/02-construction/coding-prompts/UC-003-security-coding-prompt.md`
- Model: `gpt-5.6-sol`, `medium`, `standard`; effective telemetry unavailable
- Evidence/fingerprint: two unsafe decorator returns in `register.dto.ts` / `be-lint:register-dto-transform-return`
- Requirements: none
- Source before: `sha256:d2b433de227930145e96f85f33a43609a91b27e731785043ab2a291caac955b2`
- Start: `2026-10-20T08:27:08.211+07:00` / `1792459628212`

## Objective and boundaries

Add explicit safe transform callback typing only. Preserve all normalization and validation behavior; no API, schema, auth, feature, test, or unrelated change. Rerun backend lint and append telemetry.
