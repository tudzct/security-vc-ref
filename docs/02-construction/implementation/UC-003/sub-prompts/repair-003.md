# Bug-fixing Sub-prompt

## Run context

- Use case: UC-003 - Recover Password
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-003-security-coding-prompt.md`
- Repair iteration: 3
- Repair ID and sub-prompt path: `repair-003 / docs/02-construction/implementation/UC-003/sub-prompts/repair-003.md`
- Category / trigger: TECHNICAL / LINT
- Repair model requested/effective ID, snapshot, reasoning effort/mode: requested `gpt-5.6-luna`, medium, standard; effective telemetry unavailable
- Error source: LINT
- Error evidence: The backend ESLint run reports `@typescript-eslint/no-unnecessary-type-assertion` in new UC-03 input extraction at `rate-limit.service.ts:101,105` and `password-recovery.service.ts:169`.
- Error fingerprint: `uc003-eslint-unnecessary-assertions-in-recovery-input`
- Expected behavior / unmet requirement IDs: Keep runtime guards while removing redundant assertions from the new recovery handling.
- Source revision before repair: `sha256:a39226c76bb4148e8f24d0ad6b9540a7e4c89ecdfb04273499c2d22686be7f2f`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-02T12:49:04.793+07:00` / `1796190544793`

## Objective

Remove only the newly introduced unnecessary TypeScript assertions in the recovery code and rate-limit input extraction. Preserve validation and rate-limit semantics.

## Mandatory boundaries

- Inspect the current implementation and identify the root cause before editing.
- Make the smallest coherent change necessary for this lint finding.
- Do not change approved business rules, API contracts, schema, authentication/authorization policy or public behavior.
- Do not add features, dependencies, endpoints, entities or requirements.
- Do not delete, bypass or weaken Prompt E controls or validation.
- Do not create or run tests or test cases.

## Required completion

Report the root cause, changed files, correction, resulting source revision, unresolved items and permitted lint evidence. Capture this repair's automatic end timestamp before appending the audit record.
