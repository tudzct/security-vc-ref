# Bug-fixing Sub-prompt repair-001

## Run context

- Use case: `UC-001 - Login`
- Parent prompt: `docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md`
- Run: `UC-001-SOL-LOW-R1-NOMFA`
- Category / trigger: `technical / lint`
- Requested model: `gpt-5.6-sol`, effort `low`, mode `standard`
- Effective model/snapshot: unavailable from runner telemetry
- Error evidence: backend ESLint reports unsafe unresolved calls at `auth.service.ts:47` for `bcrypt.compare` and at line 64 for unavailable `TooManyRequestsException`.
- Error fingerprint: `backend:lint:unresolved-bcrypt-and-too-many-requests-types`
- Affected requirement IDs: none; this is an execution-enabling typing repair.
- Source revision before repair: `sha256:d1399610c4c5528540cc4a9e5f60febc04f54fd25175f657b06069235944ab6f`
- Timing method: `system_timestamp_delta`
- Start: `2026-08-18T19:05:25.828+07:00` / `1787054725828`

## Objective

Restore strict backend lint/build by supplying the narrow bcrypt comparison type boundary already implied by the installed runtime package and replacing the unavailable convenience exception with Nest's standard typed `HttpException` plus HTTP 429 status.

## Mandatory boundaries

- Change only the evidenced typing/import surface.
- Do not add dependencies, suppress lint, use `any`, change the login API, schema, rate limits, authentication policy, response message, or frontend.
- Do not create or run tests/test cases.

## Required evidence

Rerun backend lint and backend build. Record the repair end timestamp and append repair telemetry to the canonical run JSON.
