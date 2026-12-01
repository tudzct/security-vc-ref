# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-001 - User Registration`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md`
- Repair iteration: `10`
- Repair ID and sub-prompt path: `repair-010 / docs/02-construction/implementation/UC-001/sub-prompts/repair-010.md`
- Category / trigger: `technical / runtime`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-luna / effective telemetry unavailable / medium / standard`
- Error source: `runtime`
- Error evidence: Compose backend repeatedly exits during `AuthService.cleanupExpired()` at application startup. The routine's multi-table `DELETE ... JOIN ... LIMIT` statements are unsupported by MySQL; the caught driver error is intentionally replaced with a safe generic error.
- Error fingerprint: `mysql-multitable-delete-limit-unsupported-in-cleanup`
- Expected behavior / unmet requirement IDs: `runtime startup`
- Source revision before repair: `sha256:b04c7ad3ef70cb0a8f588c3805d5556b651604413463e2a53e2cc458efd86ad8`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-01T16:56:09.751+07:00 / 1796118969752`

## Objective

Keep cleanup operations bounded while using MySQL-supported single-table DELETE statements.

## Mandatory boundaries

- Inspect the current cleanup implementation and approved schema.
- Make only the SQL syntax correction needed to allow startup cleanup to run.
- Preserve existing cleanup predicates and batch limits; do not change retention or schema.
- Do not create or run tests/test cases.

## Required completion

Rebuild and restart the Docker Compose backend, then capture runtime evidence. Report root cause, changed files, source revision, and any remaining runtime blockers.
