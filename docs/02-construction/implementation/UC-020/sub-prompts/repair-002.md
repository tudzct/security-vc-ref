# Bug-fixing Sub-prompt repair-002

## Run context

- Use case: `UC-020 - Browse and Read Blog Articles`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-020-security-coding-prompt.md`
- Repair ID: `repair-002`
- Category / trigger: `technical / compile`
- Requested model: `gpt-5.6-sol`, reasoning `medium`, mode `standard`; effective telemetry unavailable
- Error evidence: backend build reports TS2558/TS7053 at migration lines 57–63 because this TypeORM `QueryRunner.query` signature is non-generic and returns `QueryResult<any>`.
- Error fingerprint: `be-uc020-migration-queryrunner-queryresult-typing`
- Affected requirement IDs: none.
- Source revision before repair: `sha256:a46c4a447280e5f9f5efbe46d1aa9d56e74ffea4dacc180914d08552d3b6bb54`
- Timing method: `system_timestamp_delta`
- Start: `2026-10-30T21:27:54.721+07:00` / `1793370474721`

## Objective

Correct only the compile-time representation of the two inspected SELECT result sets without changing migration SQL or schema behavior.

## Boundaries

- Preserve all SQL, fixture invariants, rollback guard, schema, and public behavior.
- Do not change other existing lint findings.
- Run backend build and the smallest scoped lint evidence; no tests.
