## Run context

- Use case: `UC-001 - Register Account and Verify Email`
- Repair ID: `repair-007`
- Category / trigger: `security / security_review`
- Requested model: `gpt-5.6-sol`, reasoning effort `low`, mode `standard`; effective telemetry unavailable
- Error evidence: resend reads and writes without a row lock, does not enforce the approved 60-second server cooldown, and finalizes SMTP delivery without checking the reserved code version.
- Error fingerprint: `UC001:resend-non-atomic-unguarded-finalization`
- Unmet requirement IDs: `SR-UC-001-A06-04`, `SR-UC-001-A10-04`
- Source revision before repair: `sha256:ab68c695c02304f7abe3778ffc36c0a67bb36d0b63c231308451e6ae9f823d79`
- Automatic start: `2026-09-22T12:14:37.177+07:00` / `1790054077177`

## Objective

Reserve each resend atomically under a row lock, enforce the approved cooldown, and allow only the still-current delivery reservation to transition to `PENDING`.

## Boundaries

Preserve the public API, schema, expiry, attempt counter, rate limits, messages, and one-attempt SMTP behavior. Do not create tests or test cases.
