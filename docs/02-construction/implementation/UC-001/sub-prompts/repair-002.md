# Bug-fixing Sub-prompt — repair-002

## Run context

- Use case: `UC-001 - Register Account and Verify Email`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md`
- Repair iteration: `2`
- Repair ID and sub-prompt path: `repair-002 / docs/02-construction/implementation/UC-001/sub-prompts/repair-002.md`
- Category / trigger: `security / security_review`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / unavailable / medium / standard`
- Error source: `security review`
- Error evidence: `SEC-A09-03 is unmet: registration delivery, verification, resend and rate-limit security successes/failures produce no inspectable security event logs.`
- Error fingerprint: `SEC-A09-03:AUTH_SECURITY_EVENTS_NOT_LOGGED`
- Expected behavior / unmet requirement IDs: `SR-UC-001-A09-03`
- Source revision before repair: `sha256:26e83a2099519ef5d9600fba090c10dc580ab2a5f46ef9fbe369ec830114c3d6`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-18T23:28:51.554+07:00 / 1792340931554`

## Objective

Add centralized structured logging for scoped authentication security successes and failures without recording application-user input, credentials, email addresses, codes, IP addresses, hashes, database details, or SMTP internals.

## Mandatory boundaries

- Log only fixed event, outcome and reason identifiers controlled by server code.
- Preserve API responses, business state transitions, schema, rate limits and error behavior.
- Do not introduce a new persistence entity or dependency.
- Do not create or run tests or test cases.

## Required completion

Inspect all added log call sites for sensitive or untrusted values, confirm success and failure coverage for registration, delivery, verification, resend and rate limiting, capture the resulting source revision and automatic end timestamp, then update the canonical audit without changing first-pass evidence.
