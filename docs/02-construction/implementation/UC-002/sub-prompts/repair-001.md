# Bug-fixing Sub-prompt — repair-001

## Run context

- Use case: `UC-002 - Register`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-002-security-coding-prompt.md`
- Repair iteration: `1`
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-002/sub-prompts/repair-001.md`
- Category / trigger: `security / security_review`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / low / standard`
- Error source: `security review`
- Error evidence: `JWT issuance configures exp/iss/aud, but finalsource/be/src contains no Passport JWT verification strategy or server-side expiry enforcement path.`
- Error fingerprint: `SR-UC-002-A07-01:no-server-side-jwt-verification`
- Expected behavior / unmet requirement IDs: `SR-UC-002-A07-01`
- Source revision before repair: `bdab0218001fe5923a881cd84778032a9199d926`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-05T23:13:56.723+07:00 / 1791216836723`

## Objective

Add the smallest server-side JWT verification strategy that validates signature, expiry, issuer and audience using the existing external configuration.

## Mandatory boundaries

- Do not add or change a public endpoint, request/response contract, schema or business rule.
- Reuse the existing JWT secret, issuer and audience configuration.
- Keep expiry verification enabled and reject tokens without a valid numeric subject.
- Do not modify unrelated login/registration behavior or add tests.

## Required completion

Build and lint the backend, capture the resulting source revision and repair end timestamp, then update only the current security assessment while preserving `first_pass_security`.
