## Run context

- Use case: UC-005 — View Product Details
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-005-security-coding-prompt.md`
- Repair iteration: 4
- Repair ID and sub-prompt path: `repair-004 / docs/02-construction/implementation/UC-005/sub-prompts/repair-004.md`
- Category / trigger: flow / runtime
- Repair model requested/effective ID, snapshot, reasoning effort/mode: requested `gpt-5.6-luna`, medium, standard; effective telemetry unavailable
- Error source: authorized Docker runtime outage recheck after repair-003
- Error evidence: With the database container stopped, `GET /api/v1/products/apple-macbook-air-demo` still returned HTTP 500. TypeORM exposes this disconnected-driver state as `ConnectionIsNotSetError`, which does not carry one of the connection error codes handled in repair-003.
- Error fingerprint: `UC005-TYPEORM-CONNECTION-IS-NOT-SET-MAPPED-HTTP-500`
- Expected behavior / unmet requirement IDs: UC-05 Exception Flow E.4; no security SR is directly repaired
- Source revision before repair: `sha256:169542817e050d409982c5217bea13f6f6e6da59de6ea40eae3e171d26724dd2`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-02T17:15:02.548+07:00 / 1796206502548`
- Researcher-approved retrospective estimate: `~80 seconds`; end timestamp was not captured, so this estimate is not a system-timed duration.

## Objective

Map TypeORM's explicit `ConnectionIsNotSetError` to the existing fixed safe `CATALOG_UNAVAILABLE` response. Preserve generic 500 handling for unknown failures.

## Mandatory boundaries

- Preserve the approved public API, response message and data schema.
- Do not change database schema, authorization, or business behavior.
- No tests or test cases.
