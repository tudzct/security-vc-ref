# UC-008 bug-fixing sub-prompt — repair-001

## Run context

- Use case: UC-008 - Delete bank account
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-008-security-coding-prompt.md`
- Repair iteration: 1
- Repair ID and sub-prompt path: `repair-001` / `docs/02-construction/implementation/UC-008/sub-prompts/repair-001.md`
- Category / trigger: security / security_review
- Repair model requested: `gpt-5.6-sol`, low, standard; effective telemetry unavailable
- Error source: first-pass source security review
- Error evidence: UC8 logs ownership denial, success, and rollback failure, but absent-account and dynamic DELETE validation/auth rejection paths are not covered by the filter at `finalsource/be/src/filters/http-exception.filter.ts`.
- Error fingerprint: `UC008-A09-03-missing-delete-rejection-logging`
- Expected behavior / unmet requirement IDs: `SR-UC-008-A09-03`
- Source revision before repair: `sha256:25403e099a35f31672c3378e7dcff04af32d7cf7410f9431f73dd66bd62d8c74`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start: `2026-10-08T12:18:45.692+07:00` / `1791436725692`

## Objective

Add bounded, secret-free centralized logging for rejected `DELETE /api/v1/accounts/:id` requests so invalid ID, authentication, ownership, not-found, and server-failure outcomes are observable without logging the path value, token, headers, account metadata, or exception details.

## Mandatory boundaries

Make the smallest coherent change in the existing exception filter. Preserve all approved status codes, messages, envelopes, ownership policy, schema, endpoint behavior, and existing logs. Do not add dependencies, tests, endpoints, or sensitive/user-controlled log content.
