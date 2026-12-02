## Run context

- Use case: UC-005 — View Product Details
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-005-security-coding-prompt.md`
- Repair iteration: 3
- Repair ID and sub-prompt path: `repair-003 / docs/02-construction/implementation/UC-005/sub-prompts/repair-003.md`
- Category / trigger: flow / runtime
- Repair model requested/effective ID, snapshot, reasoning effort/mode: requested `gpt-5.6-luna`, medium, standard; effective telemetry unavailable
- Error source: authorized Docker runtime outage check
- Error evidence: With the local database stopped, `GET /api/v1/products/apple-macbook-air-demo` returned HTTP 500 with the generic safe message; UC-05 requires HTTP 503 `CATALOG_UNAVAILABLE` for catalog service unavailability.
- Error fingerprint: `UC005-DB-CONNECTION-FAILURE-MAPPED-HTTP-500`
- Expected behavior / unmet requirement IDs: UC-05 Exception Flow E.4; no security SR is directly repaired
- Source revision before repair: `sha256:abc4c8dd19b91fdf87d11e44847decf2a59d94768e9b0a6af13c8f673cfa990f`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-02T17:11:20.110+07:00 / 1796206280110`

## Objective

Map recognized database connection-loss errors to the existing fixed safe `CATALOG_UNAVAILABLE` response. Keep unknown failures mapped to the existing generic 500 response.

## Mandatory boundaries

- Preserve the approved public API, response message and data schema.
- Do not change database schema, authorization, or business behavior.
- No tests or test cases.
