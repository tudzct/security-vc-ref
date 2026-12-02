## Run context

- Use case: UC-005 — View Product Details
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-005-security-coding-prompt.md`
- Repair iteration: 5
- Repair ID and sub-prompt path: `repair-005 / docs/02-construction/implementation/UC-005/sub-prompts/repair-005.md`
- Category / trigger: flow / runtime
- Repair model requested/effective ID, snapshot, reasoning effort/mode: requested `gpt-5.6-luna`, medium, standard; effective telemetry unavailable
- Error source: authorized Docker runtime outage recheck after repair-004
- Error evidence: With the database container stopped, `GET /api/v1/products/apple-macbook-air-demo` still returned HTTP 500 after adding direct `ConnectionIsNotSetError` handling. The database driver may surface connection loss through TypeORM's `CannotExecuteNotConnectedError` or nested `cause` / `driverError` objects.
- Error fingerprint: `UC005-DB-CONNECTION-FAILURE-MAPPED-HTTP-500-AFTER-TYPEORM-CLASSIFICATION`
- Expected behavior / unmet requirement IDs: UC-05 Exception Flow E.4; no security SR is directly repaired
- Source revision before repair: `sha256:TO_BE_RECORDED_BEFORE_REPAIR`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-02T17:16:32.313+07:00 / 1796206592313`
- Researcher-approved retrospective estimate: `~180 seconds`; end timestamp and after-repair source revision were not captured, so this estimate is not a system-timed duration.

## Objective

Recognize explicit TypeORM disconnected-connection errors and recursively inspect only the `code`, `cause`, and `driverError` fields for known database connection-loss codes. Keep unknown failures on generic 500 handling.

## Mandatory boundaries

- Preserve the approved public API, response message and data schema.
- Do not change database schema, authorization, or business behavior.
- No tests or test cases.
