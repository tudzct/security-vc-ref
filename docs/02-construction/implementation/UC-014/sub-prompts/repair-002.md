## Run context

- Use case: `UC-014 - Manage Browsing History`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-014-security-coding-prompt.md` (Approved)
- Repair iteration: `2`
- Repair ID and sub-prompt path: `repair-002 / docs/02-construction/implementation/UC-014/sub-prompts/repair-002.md`
- Category / trigger: `TECHNICAL / RUNTIME`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / unavailable / medium / standard`
- Error source: `Docker runtime/source configuration review`
- Error evidence: `CreateUc014BrowsingHistorySchema1793185000000 exists but is absent from DatabaseModule migrations; migrationsRun cannot create UC-014 tables.`
- Error fingerprint: `be-runtime-uc014-migration-not-registered`
- Expected behavior / unmet requirement IDs: `Prompt A approved UC-014 schema persistence; no frozen SR is directly repaired`
- Source revision before repair: `sha256:75868b36c22beb7092e30417d21481869a0d3750220f39fd47b02978daafbb3f`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-28T21:04:04.051+07:00 / 1793196244052`

## Objective

Register the existing approved UC-014 migration so TypeORM `migrationsRun` applies it during backend startup.

## Mandatory boundaries

- Add only the migration import and ordered migration-list entry.
- Do not alter schema SQL, entities, API behavior, data, Docker volumes, or unrelated migrations.
- Do not create or run tests or test cases.

## Required completion

Run the backend build, rebuild/restart only the Compose backend, confirm health and inspect that both approved table names exist, then capture the repair end timestamp and audit telemetry.
