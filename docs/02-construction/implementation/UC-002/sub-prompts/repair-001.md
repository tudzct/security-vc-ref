# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-002 - Sign In`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-002-security-coding-prompt.md / Approved`
- Repair iteration: `1`
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-002/sub-prompts/repair-001.md`
- Category / trigger: `SECURITY / SECURITY_REVIEW`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / runtime telemetry pending / medium / standard`
- Error source: `SECURITY REVIEW`
- Error evidence: `finalsource/be/src/modules/auth/session-auth.service.ts hard-codes the eight-hour session lifetime, bcrypt work factor 12, and 5/20 attempts per 900-second login limits; corresponding external configuration fields are absent.`
- Error fingerprint: `UC002-SEC-A02-05-HARDCODED-SECURITY-CONSTANTS`
- Expected behavior / unmet requirement IDs: `SR-UC-002-A02-05`
- Source revision before repair: `sha256:a476a664c7612c05e4ca95816dc1c768082cd246e1f89a168c225c8985c446f6`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-19T13:27:39.497+07:00 / 1792391259498`

## Objective

Externalize only the UC-002 session lifetime, bcrypt work factor, login-email threshold, login-IP threshold, and login rate-limit window through validated backend configuration. Preserve the approved values as explicit research-runtime environment inputs and keep all public behavior, API contracts, schema, and authorization unchanged.

## Mandatory boundaries

- Inspect the current implementation and identify the root cause before editing.
- Make the smallest coherent change necessary for this error.
- MUST NOT change approved business rules, API contracts, database schema, authentication/authorization policy, public behavior, architecture or unrelated UI.
- MUST NOT change the approved values: 8-hour session lifetime, bcrypt cost 12, email limit 5, IP limit 20, and 900-second window.
- MUST NOT add dependencies, screens, endpoints, entities, migrations, tests, or test cases.
- MUST NOT address TLS, Secure-cookie applicability, persistent-cookie behavior, or any other SR in this invocation.
- Preserve already-correct functionality and unrelated user changes.

## Required completion

Report root cause, files changed, precise correction, source revision after repair, unresolved items and whether `SR-UC-002-A02-05` is now satisfied from inspectable configuration/source evidence. Do not run Docker or tests. A build/lint attempt is permitted only if local dependencies exist; otherwise record the existing environment limitation without installing packages.
