# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-013 - View Goals`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-013-security-coding-prompt.md / approved`
- Repair iteration: `1`
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-013/sub-prompts/repair-001.md`
- Category / trigger: `technical / lint`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / unavailable / low / standard`
- Error source: `lint`
- Error evidence: `finalsource/be/src/database/migrations/1791728321000-create-goals.ts:27:145 @typescript-eslint/no-unsafe-member-access on rows[0].count`
- Error fingerprint: `eslint:@typescript-eslint/no-unsafe-member-access:create-goals-down:rows[0].count`
- Expected behavior / unmet requirement IDs: `Backend lint passes; no SR is directly repaired by this technical iteration.`
- Source revision before repair: `sha256:9c37d194f1b0c4431bea01ace0791bbe5d2dd24a3cdb6d41c710b6579553267a`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-11T21:24:49.884+07:00 / 1791728689884`

## Objective

Fix only the evidenced unsafe member access in the destructive rollback guard while preserving the approved schema and rollback behavior.

## Mandatory boundaries

- Inspect the current implementation and identify the root cause before editing.
- Make the smallest coherent change necessary for this error.
- MUST NOT change approved business rules, API contracts, database schema, authentication/authorization policy, public behavior, architecture or unrelated UI.
- MUST NOT weaken the non-empty-table rollback protection.
- Preserve already-correct functionality and unrelated user changes.
- Generate source-code corrections only. Do not create or run tests or test cases.

## Required completion

Rerun backend lint and build, capture the post-repair source revision and automatic end timestamp, then append repair telemetry through the canonical audit.
