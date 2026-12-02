# Bug-fixing Sub-prompt

## Run context

- Use case: UC-002 — Sign In
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-002-security-coding-prompt.md` (Approved)
- Approved schema decision: `docs/02-construction/implementation/UC-002/schema.json`
- Repair iteration: 3
- Repair ID and sub-prompt path: `repair-003 / docs/02-construction/implementation/UC-002/sub-prompts/repair-003.md`
- Category / trigger: `security / runtime`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: requested `gpt-5.6-luna`, `medium`, `standard`; effective telemetry unavailable.
- Error source: Current-source Docker Compose login flow and rolled-back TypeORM diagnostic
- Error evidence: After the approved LOGIN CHECK migration, POST login still returned HTTP 503. A rolled-back repository insert using the compiled `RateLimitEvent` entity produced `ER_BAD_FIELD_ERROR` 1054, `Unknown column 'created_at'`; raw SQL using the existing table columns succeeded. The migration intentionally preserves the existing table shape; the entity maps a `CreateDateColumn` absent from that table.
- Error fingerprint: `ER_BAD_FIELD_ERROR-RateLimitEvent-created_at-column-mismatch`
- Expected behavior / unmet requirement IDs: Persist and release the approved login limiter reservations using only the existing `rate_limit_events` columns. Direct SR: `SR-UC-002-A07-03`.
- Source revision before repair: `sha256:f1f7ee41ab7146c6aabba109e703aa3d005ec33aa57e1518ff5980cb3a9c3024`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-02T11:11:25.385+07:00` / `1796184685385`.

## Objective

Fix only the evidenced entity/table column mismatch without changing the approved schema or adding a column.

## Mandatory boundaries

- Keep the approved migration and entity schema contract unchanged.
- Replace only the login reservation insert with parameterized SQL that names the existing table columns and captures that insert's generated ID for exact reservation release.
- Preserve atomic locking, the 5/30 limits, 15-minute windows, safe errors and stored failed-attempt semantics.
- Do not change other registration/verification limiter paths, API contracts, dependencies, or UI; do not create or run tests.

## Root cause and correction

`RateLimitEvent` metadata includes `created_at`, but the approved existing `rate_limit_events` table has no such column. TypeORM repository insertion therefore fails before authentication. Use the same bound SQL approach as the existing registration limiter for each login reservation and obtain `insertId` from MySQL's result header; keep exact reservation IDs so successful authentication removes only its own reservations.

## Completion evidence

Rebuild/restart the backend through Docker Compose and repeat the authorized local sign-in with the synthetic verified account. Confirm the login response, cookie-backed session, and dashboard before capturing the end timestamp.

- Automatic end ISO / epoch milliseconds: `2026-12-02T11:13:38.637+07:00` / `1796184818637`.
- Duration: `133.252` seconds.
- Source revision after repair: `sha256:d0d00cf4a9f5f5a0605ddb0a7a0f973000d6c5b9fed489feec9c071bbc66931e` (SHA-256 over sorted relative paths and file bytes under `finalsource/`, excluding `.git` and `node_modules`).
- Result: backend Docker build passed; current-source login returned HTTP 200, the browser confirmed and reloaded the cookie-backed session, and the dashboard displayed the synthetic account shell. No LOGIN reservation rows remained after success.
