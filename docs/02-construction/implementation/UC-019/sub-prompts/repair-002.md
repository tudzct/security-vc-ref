# Bug-fixing Sub-prompt repair-002

## Run context

- Use case: `UC-019 - Submit a Support Request`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-019-security-coding-prompt.md`
- Repair ID: `repair-002`
- Category / trigger: `technical / lint`
- Requested model: `gpt-5.6-sol`, reasoning `medium`, mode `standard`; effective telemetry unavailable from the local runner
- Error evidence: backend lint reports two `@typescript-eslint/no-unsafe-assignment` findings in `1793580000000-CreateUc019SupportRequests.ts` because `QueryRunner.query` returns `any` and the migration assigns that value directly to typed arrays.
- Error fingerprint: `be-lint-uc019-migration-queryrunner-unsafe-count-assignments`
- Affected requirement IDs: none; this is a migration lint/type-boundary defect.
- Source revision before repair: `sha256:c0b08609cc282f90dc76829871b47bf3acf46f83cee2e7fcd969feda6b53fe2b`
- Timing method: `system_timestamp_delta`
- Start: `2026-10-30T16:07:03.256+07:00` / `1793351223257`

## Objective

Treat raw migration query results as unknown and validate the count-row shape before using it, without changing the approved tables, destructive-down guard, or runtime behavior.

## Boundaries

- Change only the UC-019 migration.
- Preserve the approved schema and the refusal to drop non-empty tables.
- Run the targeted migration lint check and backend build only. Do not create or run tests.
