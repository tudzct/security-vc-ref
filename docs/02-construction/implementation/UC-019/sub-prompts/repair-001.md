# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-019 - Submit a Support Request`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-019-security-coding-prompt.md` (approved)
- Repair iteration: `1`
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-019/sub-prompts/repair-001.md`
- Category / trigger: `TECHNICAL / COMPILE`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-luna / unknown / medium / standard`; effective telemetry unavailable.
- Error source: `COMPILE`
- Error evidence: Authorized non-test `docker compose -f finalsource/compose.yaml build backend frontend` first failed TypeScript parsing because `support.service.ts` contained literal `\"SELECT ...` source text and the migration used `\\'` inside single-quoted TypeScript strings. After correcting only SQL delimiters, the same build exposed `TS2322` at `support.service.ts:150`: `.map()` widened `type` from the intended `'EMAIL' | 'IP'` union to `string`, making the returned array incompatible with `SupportRateScope[]`.
- Error fingerprint: `uc019-backend-typescript-compile-failures-sql-delimiters-and-rate-scope-literal-widening`
- Expected behavior / unmet requirement IDs: `Compile the approved UC-019 implementation; no direct Prompt E SR is the objective of this technical repair.`
- Source revision before repair: `sha256:391e83a131a6528e1605744662bbcea4b80d2b2023d05836638639e40d680fdd`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-04T16:46:29.856+07:00 / 1796377589856`

## Objective

Replace only malformed TypeScript delimiters for constant SQL statements with valid template-string delimiters, and preserve literal types in the existing two rate-limit scope declarations so the return value satisfies `SupportRateScope[]`. Preserve all SQL text, parameterization, API behavior, transaction/rate-limit logic, schema and validation.

## Mandatory boundaries

- Inspect the current implementation and identify the root cause before editing.
- Make the smallest coherent change necessary for this compile error.
- MUST NOT change approved business rules, API contracts, database schema, authentication/authorization policy, public behavior, architecture or unrelated UI.
- MUST NOT invent a new business rule, workflow, screen, endpoint, entity, dependency or security requirement.
- MUST NOT delete, bypass or weaken Prompt E controls or validation to hide the error.
- Generate source-code corrections only. Do not create or run tests or test cases.

## Required completion

Rerun the Docker Compose backend/frontend build that exposed the defect. The repair resolved the compile errors; the build completed successfully. Automatic end: `2026-12-04T16:48:34.437+07:00 / 1796377714438`. Resulting source revision: `sha256:aa6eb3acfbdf85c15f31e81c31b294a3831924c7ee2f8fc2660704a6dd6fbba5`.
