# UC-011 Repair 003 — HTTP status lint safety

## Run context

- Use case: UC-011 — Manage Account Profile
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-011-security-coding-prompt.md`
- Repair iteration: 3
- Repair ID and sub-prompt path: `repair-003 / docs/02-construction/implementation/UC-011/sub-prompts/repair-003.md`
- Category / trigger: technical / lint
- Requested model tuple: `gpt-5.6-luna`, Luna Medium, medium/standard; effective tuple unavailable from runner telemetry
- Error source: ESLint on shared `src/filters/http-exception.filter.ts`
- Error evidence: six `@typescript-eslint/no-unsafe-enum-comparison` errors at lines 20, 25 and 26 compare numeric `HttpException.getStatus()` output to `HttpStatus` enum members.
- Error fingerprint: `ESLINT-no-unsafe-enum-comparison-http-status-number`
- Expected behavior / unmet requirement IDs: preserve current safe profile and tracking error envelopes/messages; no security SR directly repaired
- Source revision before repair: `sha256:030c3d3acd7aa5109e324057bd851dcaf37f592680da48c5485271c21a8075ec`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start: `2026-12-03T17:10:11.176+07:00` / `1796292611177`

## Objective

Resolve only the evidenced status-code enum comparison lint errors while preserving all current HTTP statuses and safe error response behavior.

## Mandatory boundaries

- Use widened numeric status constants or an equally narrow type-safe correction.
- Do not change approved business rules, API contracts, schema, authentication/authorization policy or unrelated shared filter behavior.
- Do not add tests or test cases.

## Required completion

Record the automatic end timestamp after the scoped lint and permitted backend build checks. Append this repair's raw endpoint pairs, duration, model, token availability, before/after evidence and status to the canonical run metrics.
