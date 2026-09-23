## Run context

- Use case: `UC-002 - Sign In`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-002-security-coding-prompt.md`
- Repair iteration: `2`
- Repair ID: `repair-002`
- Category / trigger: `SECURITY / SECURITY_REVIEW`
- Error evidence: the DTO lookahead counts UTF-16 code units, so an astral Unicode character can satisfy the eight-character minimum with fewer than eight Unicode code points.
- Error fingerprint: `SEC-A07-02_password_minimum_counts_utf16_units`
- Expected behavior / unmet requirement IDs: `SR-UC-002-A07-02`
- Source revision before repair: `sha256:e24e167f2c32df888716b6d864847e1f6cd7b1c5eb61c8f14cf2f221a49c5514`
- Automatic start ISO / epoch milliseconds: `2026-09-22T20:19:18.334+07:00 / 1790083158335`

## Objective

Enforce the approved password length at the authentication boundary as at least eight Unicode code points and at most 72 UTF-8 bytes.

## Mandatory boundaries

- Keep the public API, schema, limiter policy and generic credential-failure response unchanged.
- Do not add dependencies, tests or test cases.
- Preserve all already-correct UC-002 behavior and Prompt E controls.

## Required completion

Add one bounded server-side validation before rate-limited credential verification and retain the safe validation envelope.
