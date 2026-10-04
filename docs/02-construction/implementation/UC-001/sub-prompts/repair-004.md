# Bug-fixing Sub-prompt — repair-004

## Run context

- Use case: `UC-001 - Login`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md`
- Repair ID: `repair-004`
- Category / trigger: `technical / runtime`
- Requested model: `gpt-5.6-sol`, effort `low`, mode `standard`; effective telemetry unavailable
- Error evidence: Docker backend healthcheck never becomes healthy. Bounded backend logs show migration `CreateUsers1791135661000` repeatedly fails with MySQL `ER_DUP_KEYNAME` while executing `CREATE UNIQUE INDEX uq_users_email ON users (email)` after a partially applied DDL attempt.
- Error fingerprint: `BE-RUNTIME-MYSQL-MIGRATION-DUPLICATE-UQ-USERS-EMAIL`
- Affected requirement IDs: none; this is an execution-enabling migration repair.
- Source revision before repair: `sha256:5a06bb8caa797cd876b5aaabf1f0e4947607986d4948e44df493ce19aa1cb65d`
- Timing method: `system_timestamp_delta`
- Automatic start: `2026-10-05T01:01:18.990+07:00` / `1791136878990`

## Objective

Make the existing users-table migration safely resume after MySQL has auto-committed a partial table/index DDL application, without deleting the retained Docker volume.

## Mandatory boundaries

- Change only the migration logic needed to inspect the current `users` table and create `uq_users_email` only when it is absent.
- Preserve the approved users schema, unique-email invariant, entity mapping, migration name and down behavior.
- Do not delete/reset database data, add a new migration, change `synchronize`, add dependencies, or create/run tests.
- Rerun backend build and lint, then rebuild/restart the affected Docker services and verify backend health.

## Required completion

Record the minimal migration change, resulting source revision, build/lint/runtime evidence, dedicated end timestamp and repair telemetry while preserving `first_pass_security` unchanged.
