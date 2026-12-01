# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-001 - User Registration`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md`
- Repair iteration: `9`
- Repair ID and sub-prompt path: `repair-009 / docs/02-construction/implementation/UC-001/sub-prompts/repair-009.md`
- Category / trigger: `technical / runtime`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-luna / effective telemetry unavailable / medium / standard`
- Error source: `runtime`
- Error evidence: TypeORM startup rejected the migration because its name lacked the required 13-digit JavaScript timestamp suffix. After renaming the migration class and `name`, backend compilation succeeded and startup progressed to `AuthService.cleanupExpired`; a distinct cleanup SQL failure is being tracked in repair-010.
- Error fingerprint: `typeorm-migration-name-missing-13-digit-timestamp`
- Expected behavior / unmet requirement IDs: `runtime startup`
- Source revision before repair: `sha256:828f96a96737ba8c407d82bad5445b277e02cb14b1b4cea0639674f4da47b60e`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-01T16:51:48.702+07:00 / 1796118708702`

## Objective

Correct the TypeORM migration identifier so migrations can initialize under the approved TypeORM setup.

## Mandatory boundaries

- Inspect the current migration and database module before editing.
- Make the smallest coherent change necessary for the migration naming requirement.
- Do not change schema, approved business rules, API contracts, or runtime security controls.
- Do not create or run tests/test cases.

## Required completion

The migration class and registered import use the same timestamp-suffixed name. Backend build passes and runtime proceeds beyond migration initialization. A separate cleanup SQL failure remains in repair-010.
