# Bug-fixing Sub-prompt — repair-002

## Run context

- Use case: UC-010 — Compare Products
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-010-security-coding-prompt.md` (Approved)
- Repair iteration: 2
- Repair ID and sub-prompt path: `repair-002 / docs/02-construction/implementation/UC-010/sub-prompts/repair-002.md`
- Category / trigger: SECURITY / SECURITY_REVIEW
- Model requested: `gpt-5.6-luna`, reasoning effort `medium`, mode `standard`; effective model telemetry unavailable
- Error source: source-based first-pass security audit
- Error evidence: `SEC-A08-04` found the cookie accepted by shape alone with no integrity check; `SEC-A02-05` found seven-day comparison-token lifetime hard-coded in controller/service.
- Error fingerprint: `comparison-cookie-unsigned-and-token-ttl-hardcoded`
- Expected behavior / unmet requirement IDs: `SR-UC-010-A08-04`, `SR-UC-010-A02-05`.
- Source revision before repair: `sha256:f054fb48a6e1293fdabd7716905ac6986049731b9a61104d79715792f6a10fc6`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-03T15:02:25.480+07:00` / `1796284945481`

## Objective

Add integrity validation to the browser comparison cookie and externalize its token byte length and maximum age through validated Compose environment configuration.

## Mandatory boundaries

- Sign and verify the opaque token with HMAC-SHA-256 and a dedicated external secret; compare signatures in constant time.
- Reject malformed or invalidly signed cookie values before using them as a comparison lookup key.
- Use the configured token byte length and maximum age consistently for token issue, validation, persistence expiration, and cookie lifetime.
- Do not change comparison business rules, endpoints, schema, or the approved browser ownership model.
- Do not add tests or test cases.
