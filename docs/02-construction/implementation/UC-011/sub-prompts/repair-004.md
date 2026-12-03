# UC-011 Repair 004 — Auth service lint safety

## Run context

- Use case: UC-011 — Manage Account Profile
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-011-security-coding-prompt.md`
- Repair iteration: 4
- Repair ID and sub-prompt path: `repair-004 / docs/02-construction/implementation/UC-011/sub-prompts/repair-004.md`
- Category / trigger: technical / lint
- Requested model tuple: `gpt-5.6-luna`, Luna Medium, medium/standard; effective tuple unavailable from runner telemetry
- Error source: ESLint on shared `src/auth/auth.service.ts`, which UC11 modifies for cookie scope
- Error evidence: eight findings: unnecessary structural type assertions, throwing values not narrowed to Error, and a resend version local declared with `let` despite never being reassigned.
- Error fingerprint: `ESLINT-auth-service-unsafe-throws-assertions-prefer-const`
- Expected behavior / unmet requirement IDs: preserve authentication error statuses and cookie/session behavior; no security SR directly repaired
- Source revision before repair: `sha256:66c6eb831ff0154c6aa9da7f75260493143c091c400d78ec1a73e752730396a7`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start: `2026-12-03T17:35:12.477+07:00` / `1796294112477`

## Objective

Resolve only the auth service lint findings using explicit Nest/JavaScript error type narrowing and immutable local bindings. Preserve response and session behavior.

## Mandatory boundaries

- Do not change API payloads, status/message semantics, registration/session policy, or the approved cookie Path decision.
- Do not change unrelated files or add tests/test cases.

## Required completion

Record the automatic end timestamp after scoped lint and backend build. Append raw endpoints, duration, model/token availability, before/after evidence and status to canonical run metrics.
