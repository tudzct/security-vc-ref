# Bug-fixing Sub-prompt — repair-005

## Run context

- Use case: `UC-004 - Browse, Search and Filter Products`
- Repair ID: `repair-005`
- Category / trigger: `technical / runtime`
- Requested model: `gpt-5.6-sol / medium / standard`; effective telemetry unavailable
- Error evidence: Docker backend repeatedly fails migration with `ER_TABLE_EXISTS_ERROR catalog_categories`. Read-only metadata shows all five UC-004 tables, 31 products, and only 17/expected tag links, while the TypeORM migration record is absent. Source inspection shows product index 12 inserts the same `wireless` composite key twice, causing the original non-transactional MySQL migration to stop after DDL and partial seed.
- Error fingerprint: `MYSQL-UC004-MIGRATION-PARTIAL-SEED-DUPLICATE-PRODUCT-TAG`
- Source revision before repair: `finalsource_sha256:e3178f18d297a40ebd76d6516190d570645a9272930c01df07f0dfc1bdeac746`
- Start: `2026-10-25T11:06:56.704+07:00 / 1792901216705`

## Objective

Prevent the duplicate tag link and make the approved migration safely resumable after MySQL autocommitted its earlier DDL/seed statements.

## Boundaries

Preserve the approved five-table schema and deterministic seed values. Do not drop tables, reset volumes, delete data, alter public APIs, add dependencies, or run tests.

## Completion

Rebuild/restart only the backend, verify migration completion and the expected 41 unique tag links, then verify backend health.
