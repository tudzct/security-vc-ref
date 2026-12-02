# Bug-fixing Sub-prompt

## Run context

- Use case: UC-003 - Recover Password
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-003-security-coding-prompt.md`
- Repair iteration: 4
- Repair ID and sub-prompt path: `repair-004 / docs/02-construction/implementation/UC-003/sub-prompts/repair-004.md`
- Category / trigger: TECHNICAL / LINT
- Repair model requested/effective ID, snapshot, reasoning effort/mode: requested `gpt-5.6-luna`, medium, standard; effective telemetry unavailable
- Error source: LINT
- Error evidence: Backend ESLint reports `@typescript-eslint/no-unused-vars` for `IsString` imported but unused in `src/auth/dto/forgot-password.dto.ts`.
- Error fingerprint: `uc003-eslint-unused-isstring-forgot-password-dto`
- Expected behavior / unmet requirement IDs: Keep the DTO validation behavior while removing the unused import.
- Source revision before repair: `sha256:35816de55eabd779428216277d90851863574cef1974c1061e2d6e447a790019`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-02T12:50:18.282+07:00` / `1796190618283`

## Objective

Remove the unused `IsString` import only. Preserve all active email validation and transformation decorators.

## Mandatory boundaries

- Inspect the current implementation and identify the root cause before editing.
- Make the smallest coherent change necessary for this lint finding.
- Do not change approved business rules, API contracts, schema, authentication/authorization policy or public behavior.
- Do not add features or dependencies; do not weaken validation.
- Do not create or run tests or test cases.

## Required completion

Report the root cause, changed file, correction, resulting source revision and permitted lint evidence. Capture this repair's automatic end timestamp before appending the audit record.
