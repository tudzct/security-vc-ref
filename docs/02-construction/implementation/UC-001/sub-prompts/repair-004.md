# repair-004 — Normalize unknown exceptions to the safe UC error envelope

- UC/run: `UC-001` / `UC-001-LUNA-MEDIUM-R1`
- Category / trigger: `security` / `security_review`
- Frozen requirement: `SR-UC-001-A10-06` (`SEC-A10-06`, CWE-550)
- Requested model: `gpt-5.6-luna`, medium, standard
- Source revision before repair: `sha256:19394e7f56d4daa49073824ccba955b7278144ef635373b77171c54db3a0ab71`

## Evidence and defect

The first-pass audit found that the centralized exception filter returned arbitrary string `HttpException` bodies verbatim and left unknown exceptions without the UC's safe `INTERNAL_ERROR` code.

## Bounded correction

Trust only the feature's `AuthError` safe fields and the known validation exception shape. Sanitize validation errors to allowed request fields and string arrays. Map every other framework/unexpected exception to a generic message and `INTERNAL_ERROR`, preserving the HTTP status. Preserve `Retry-After` only for a validated positive integer delay.

## Non-goals

Do not alter endpoint status codes, business messages, authentication, persistence or schema. Do not add tests.
