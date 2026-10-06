# Bug-fixing Sub-prompt — repair-002

## Run context

- Use case: `UC-002 - Register`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-002-security-coding-prompt.md`
- Repair iteration: `2`
- Repair ID and sub-prompt path: `repair-002 / docs/02-construction/implementation/UC-002/sub-prompts/repair-002.md`
- Category / trigger: `security / security_review`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / low / standard`
- Error source: `security review`
- Error evidence: `ValidationPipe rejects malformed registration DTOs before AuthService; the exception filter returned a safe response but emitted no security event.`
- Error fingerprint: `SR-UC-002-A09-03:registration-validation-failures-unlogged`
- Expected behavior / unmet requirement IDs: `SR-UC-002-A09-03`
- Source revision before repair: `b56fd393030cb1f2db2fae11773e2116c9d32b88`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-05T23:15:24.280+07:00 / 1791216924281`

## Objective

Record rejected registration DTO validation as a constant, non-sensitive security event at the centralized exception boundary.

## Mandatory boundaries

- Do not log request fields, email, password, confirmation, hash, token, validation values or exception details.
- Do not change response status, message or envelope.
- Avoid duplicate logging for the already logged password-mismatch branch.
- Do not modify public behavior or add tests.

## Required completion

Build and lint the backend, capture the resulting source revision and repair end timestamp, then update only the current security assessment while preserving `first_pass_security`.
