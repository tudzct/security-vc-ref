# UC-010 bug-fixing sub-prompt — repair-003

## Run context

- Parent: `docs/02-construction/coding-prompts/UC-010-security-coding-prompt.md`
- Category / trigger: security / security_review
- Model: requested `gpt-5.6-sol`, low, standard; effective telemetry unavailable
- Evidence: first-pass audit found that JwtAuthGuard/validation rejections for `/api/v1/expenses/summary` bypass service logging and have no path-specific safe event in `HttpExceptionFilter`.
- Fingerprint: `sr-a09-03-expense-summary-rejection-not-logged`
- Requirement ID: `SR-UC-010-A09-03`
- Source revision before: `sha256:47acee93c43a9a26735d7980110a1374189b0ddb140d1af9dfced929eacb32b7`
- Start: `2026-10-09T16:40:14.313+07:00` / `1791538814313`

## Objective

Add one bounded, fixed-string security event for rejected UC10 requests. Include only the numeric safe status; never log token, query, URL, payload, financial values, raw input, or exception details. Change no response, authorization, schema, or unrelated behavior. Rerun backend lint and build. Do not create or run tests.
