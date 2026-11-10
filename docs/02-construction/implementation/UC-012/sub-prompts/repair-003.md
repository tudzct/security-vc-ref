# Bug-fixing Sub-prompt — repair-003

## Run context

- Use case: `UC-012 - Change Password While Signed In`
- Parent prompt: `docs/02-construction/coding-prompts/UC-012-security-coding-prompt.md`
- Category / trigger: `flow / flow_review`
- Error evidence: The controller validates the exact body allowlist but ignores query parameters, while UC-12 explicitly requires query parameters to be rejected.
- Error fingerprint: `UC012-QUERY-PARAMETERS-NOT-REJECTED`
- Affected checkpoint: request-shape validation / E.1
- Source revision before: `sha256:27d54f0861086340d8b81cb24c5ec7192ae2c8af74a0c734385f4295fd4120f9`
- Start: `2026-10-28T00:55:22.333+07:00` / `1793123722333`

## Objective

Reject any query parameter with the existing safe `VALIDATION_ERROR` contract after authenticated admission, without changing the three-field body or rate-limit ordering.

## Boundaries

- Do not change endpoint path, success response, authentication, limiter or schema.
- Do not create tests or test cases.
