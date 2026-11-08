# repair-005

Repair the evidenced backend startup defect `ER_PARSE_ERROR` for the rate-limit scope cleanup SQL ending in `... LEFT JOIN ... LIMIT 1000` on MySQL 8.4.

Replace only that incompatible multi-table DELETE form with a MySQL-compatible bounded deletion that first selects at most 1000 orphan scope IDs through a derived subquery, then deletes those IDs. Preserve the 15-minute age condition, orphan-only behavior, batch size, transaction boundary, schema, and all API behavior. Do not create or run tests. Rebuild/restart the backend in Docker Compose and verify the parse-error fingerprint is absent and the healthcheck becomes healthy.
