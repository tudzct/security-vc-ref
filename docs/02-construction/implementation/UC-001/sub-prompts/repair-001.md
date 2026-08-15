# repair-001 — TypeORM primary-key migration API

- Category/trigger: `technical` / `compile`
- Evidence: `TS2305` because TypeORM 0.3.27 does not export `TablePrimaryKey`; lint consequently reports unresolved unsafe construction.
- Fingerprint: `TS2305:typeorm:TablePrimaryKey:not-exported`
- Parent: `docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md`
- Source before: `25c2ac1438e4db4ad732e41df1d04efd0455962ae098607a95c083e194976e41`
- Model: requested `gpt-5.6-sol`, low, standard; effective telemetry unavailable.
- Start: `2026-08-14T21:46:24.652+07:00` / `1786718784652` ms.

Objective: use the installed QueryRunner signature to create the same approved named primary key. Change only the migration import/call; do not change the schema, API, behavior, dependencies, or security requirements. Do not create/run tests.
