# Bug-fixing Sub-prompt: repair-003

## Run context

- Use case: UC-017 — Rate Delivered Order
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-017-security-coding-prompt.md`
- Repair iteration: 3
- Repair ID and sub-prompt path: `repair-003 / docs/02-construction/implementation/UC-017/sub-prompts/repair-003.md`
- Category / trigger: technical / runtime
- Model: gpt-5.6-luna, medium, standard; repair-runner token telemetry unavailable
- Error source: Docker runtime / migration configuration review
- Error evidence: the backend started, but `order_reviews` was absent from MySQL. `finalsource/be/src/database/database.module.ts` sets `migrationsRun: true` while omitting the UC-017 migration from its migration registry.
- Error fingerprint: `UC017_ORDER_REVIEWS_MIGRATION_UNREGISTERED`
- Expected behavior / requirement IDs: approved UC-017 schema is applied by the configured migration runner; no Prompt E SR directly addressed.
- Source revision before repair: `sha256:3085a2dd4f2ac7c24fde5571030770630d2af3100925b03188a45b39dd4f80b9`
- Timing method: `system_timestamp_delta`
- Automatic start: `2026-12-04T14:41:52.626+07:00` / `1796370112627`

## Objective

Register the already-approved UC-017 migration with the existing TypeORM migration runner so Docker startup can apply the approved table migration.

## Mandatory boundaries

- Make only the migration import and registry correction.
- Preserve the approved schema and all existing migration behavior.
- Do not add tables, columns, APIs, dependencies, or behavior.
- Do not create or run tests.

## Required completion

Build and restart the backend through the authorized Docker Compose runtime; verify migration completion and the resulting table using a non-destructive schema query. Capture the automatic end timestamp before appending audit evidence.
