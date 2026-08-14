# UC-001 Repair 001

- Category/trigger: technical / compile
- Evidence: backend build reports TS2353 for `uniqueConstraintName` in `TableColumnOptions` and TS7016 for missing bcrypt declarations.
- Fingerprint: `TS2353 TableColumnOptions uniqueConstraintName + TS7016 bcrypt declaration missing`.
- Requirement IDs: none; immutable first-pass security scores are unchanged.
- Objective: use the supported TypeORM `TableUnique` API and add a narrowly typed local bcrypt module declaration without changing dependencies or approved schema/API behavior.
- Verification: backend build and lint only; no tests.
- Start: `2026-08-14T14:34:20.142+07:00` / `1786692860143`.

