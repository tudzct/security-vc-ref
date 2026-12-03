# repair-003 — database connection errors

Run RUN-UC002-002; security review; SR-UC-002-A10-01; fingerprint `auth-database-errors-not-mapped-to-503`. Repair-002 mapped TypeORM query failures but known connection failures remain unhandled. Add a narrow allowlist of database connection failure codes to the existing safe 503 mapping. Preserve other HTTP exceptions and unexpected errors; do not alter schema or first-pass audit. Rebuild backend without tests and record this iteration separately.
