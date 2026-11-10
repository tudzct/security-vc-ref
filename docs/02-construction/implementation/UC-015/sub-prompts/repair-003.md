# Bug-fixing Sub-prompt: repair-003

## Run context

- Use case: UC-015 - View Account Order History
- Parent coding prompt: docs/02-construction/coding-prompts/UC-015-security-coding-prompt.md (Approved)
- Repair iteration: 3
- Category / trigger: technical / runtime
- Error evidence: Docker runtime is healthy and registers the UC-015 route, but information_schema contains none of the approved account_id columns, indexes or foreign keys because the UC-015 migration is absent from DatabaseModule.migrations.
- Error fingerprint: be-runtime-uc015-migration-not-registered
- Source revision before repair: c46728a4f1ae846968f8308267f5830fe2e0cc02779cfab46ca03fcfcf313091
- Automatic start ISO / epoch milliseconds: 2026-10-29T08:43:43.467+07:00 / 1793238223467

## Objective

Register the already approved UC-015 migration in the TypeORM migration list so migrationsRun applies it at backend startup.

## Mandatory boundaries

- Do not change migration SQL, approved schema, API, authorization or Prompt E controls.
- Do not add dependencies, tests or test cases.
- Rebuild the backend container and verify only schema metadata, health and bounded UC-015 endpoint behavior.

## Required completion

Record the corrected source revision, build/runtime evidence, dedicated end timestamp and audit repair entry.

## Completion evidence

- Source revision after repair: e6e2ca376e0cc4330fab2cbc2e63f58c38db27f6628d451f15a56ea2cb90869b
- Targeted ESLint and backend build: passed.
- Docker rebuild: passed; backend and all dependent services healthy.
- Migration metadata: both approved columns, indexes and RESTRICT foreign keys present; migration ledger entry present.
- Automatic end ISO / epoch milliseconds: 2026-10-29T08:45:16.105+07:00 / 1793238316105
- Dedicated duration: 92.638 seconds
- Result: resolved without changing migration SQL, schema contract, API or Prompt E controls.
