# Bug-fixing Sub-prompt: repair-002

## Run context

- Use case: UC-015 - View Account Order History
- Parent coding prompt: docs/02-construction/coding-prompts/UC-015-security-coding-prompt.md (Approved)
- Repair iteration: 2
- Repair ID and sub-prompt path: repair-002 / docs/02-construction/implementation/UC-015/sub-prompts/repair-002.md
- Category / trigger: technical / lint
- Repair model requested: gpt-5.6-sol, medium, standard; effective telemetry unavailable
- Error source: backend ESLint
- Error evidence: `1793330000000-AddUc015AccountOrderOwnership.ts` lines 10-11 assign the `any` result of `QueryRunner.query` directly to typed arrays, producing two `@typescript-eslint/no-unsafe-assignment` findings.
- Error fingerprint: `be-eslint-no-unsafe-assignment-uc015-migration-query-result`
- Expected behavior / unmet requirement IDs: preserve the approved fail-closed rollback count check; no SR status change
- Source revision before repair: a53c68233b9e8bb33f8c776f7a8740b345bf26d979153b00ee28eefb958178b2
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: 2026-10-29T08:38:15.800+07:00 / 1793237895801

## Objective

Narrow the raw query results from `unknown` before reading the rollback counts, without changing migration SQL or rollback policy.

## Mandatory boundaries

- Do not change the approved schema, foreign keys, indexes, rollback condition, API, authorization or Prompt E controls.
- Do not repair pre-existing lint findings outside this migration.
- Do not add dependencies, tests or test cases.
- Rerun targeted ESLint for this migration and the backend build.

## Required completion

Record the corrected source revision, targeted lint/build results, dedicated end timestamp and audit repair entry.

## Completion evidence

- Source revision after repair: c46728a4f1ae846968f8308267f5830fe2e0cc02779cfab46ca03fcfcf313091
- Targeted backend ESLint: passed with `--max-warnings 0`.
- Backend build: passed (`nest build`).
- Automatic end ISO / epoch milliseconds: 2026-10-29T08:39:20.935+07:00 / 1793237960935
- Dedicated duration: 65.134 seconds
- Result: resolved; approved schema, rollback policy, API and Prompt E controls unchanged.
