## Run context

- Use case: UC-005 — View Product Details
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-005-security-coding-prompt.md`
- Repair iteration: 6
- Repair ID and sub-prompt path: `repair-006 / docs/02-construction/implementation/UC-005/sub-prompts/repair-006.md`
- Category / trigger: flow / runtime
- Repair model requested/effective ID, snapshot, reasoning effort/mode: requested `gpt-5.6-luna`, medium, standard; effective telemetry unavailable
- Error source: authorized Docker runtime outage recheck after repair-005
- Error evidence: With the database container stopped, `GET /api/v1/products/apple-macbook-air-demo` returned HTTP 500. A temporary sanitized diagnostic confirmed the service catch receives a plain `Error`, not a TypeORM connection class, with no top-level code, cause, or driverError and a 30-character message that contains none of the common connection terms. The exact message was not logged.
- Error fingerprint: `UC005-DB-CONNECTION-FAILURE-MAPPED-HTTP-500-AFTER-RECURSIVE-TYPEORM-CLASSIFICATION`
- Expected behavior / unmet requirement IDs: UC-05 Exception Flow E.4; no security SR is directly repaired
- Source revision before repair: `sha256:a092313486e65582ff76e1b3e797651384035da6e3878b3e68e37d7acb329e79`
- Source revision after repair: `sha256:e09ae4fd91c02f309cecf6702e6aedbb6e7631f0a1f22730e31e212e14dd3515`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-02T17:22:55.325+07:00 / 1796206975325`
- Automatic end ISO / epoch milliseconds: `2026-12-02T17:30:34.890+07:00 / 1796207434891`

## Objective

Recognize Node DNS resolution failure codes `EAI_AGAIN`, `ENOTFOUND` and `EAI_FAIL` in plain driver error messages, in addition to structured codes and nested errors. Remove all temporary diagnostic output. Keep unknown failures mapped to generic 500. Do not log error messages, SQL, parameters, or payloads.

## Outcome

- Targeted ESLint and NestJS build pass.
- With the MySQL container stopped, `GET /api/v1/products/apple-macbook-air-demo` returns HTTP 503 with the fixed safe catalog-unavailable message.
- After starting MySQL and waiting for its healthy status, the same endpoint returns HTTP 200 with `success: true`.
- Temporary diagnostics were removed before the final build.
- Repair duration: 459.566 seconds.

## Mandatory boundaries

- Preserve the approved public API, response message and data schema.
- Do not change database schema, authorization, or business behavior.
- No tests or test cases.
