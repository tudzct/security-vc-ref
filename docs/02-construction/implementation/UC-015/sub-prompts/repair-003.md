# Bug-fixing Sub-prompt: repair-003

## Run context

- Use case: UC-015 — View Account Order History
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-015-security-coding-prompt.md`
- Repair iteration: 3
- Repair ID and sub-prompt path: `repair-003 / docs/02-construction/implementation/UC-015/sub-prompts/repair-003.md`
- Category / trigger: technical / runtime
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-luna` / unavailable / medium / standard
- Error source: runtime integration review
- Error evidence: `finalsource/be/src/database/database.module.ts` uses `migrationsRun: true` but the approved UC15 migration `20261215-add-uc015-checkout-account-ownership.ts` is neither imported nor registered in the TypeORM migration list. Docker runtime would start without the approved nullable customer ownership columns.
- Error fingerprint: `UC15:approved-checkout-ownership-migration-not-registered`
- Expected behavior / unmet requirement IDs: Apply the already-approved schema migration when the Compose backend starts; no frozen SR is directly targeted.
- Source revision before repair: `sha256:80932a73608581c9393ee471fdd6941d9d350cab4160caf0f942508ecf6923d7`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-04T10:29:38.363+07:00 / 1796354978363`

## Objective

Register the existing approved UC15 TypeORM migration in the database module so `migrationsRun: true` applies it at runtime.

## Mandatory boundaries

- Do not change the approved migration, schema, data policy, SQL behavior or any other feature.
- Do not run destructive database operations or reset persistent Docker volumes.
- Do not add tests or test cases. Rebuild the affected backend image.

## Required completion

Record the backend Docker build result and new source revision. Verify runtime migration application after Compose startup and append this repair's evidence to the canonical run audit without changing the frozen first-pass security snapshot.
