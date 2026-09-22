## Run context

- Use case: `UC-001 - Register Account and Verify Email`
- Repair ID: `repair-010`
- Category / trigger: `flow / runtime`
- Error evidence: live register returned top-level `Request completed successfully` and nested the UC message inside `data`, contrary to the approved normalized success envelope.
- Error fingerprint: `UC001:success-envelope-message-not-promoted`
- Expected behavior: approved API-response normalization and Prompt A/C success contract.
- Source revision before repair: `sha256:1b0e853ab7ddd5da99c778fc31c09e9db96dc30bea076e05ffa1cbe133a56344`
- Automatic start: `2026-09-22T12:25:23.608+07:00` / `1790054723609`

## Objective

Promote a controller result's safe `message` into the normalized top-level success envelope and keep only domain payload fields under `data`.

## Boundaries

Preserve statuses, exact messages, domain fields, errors, and endpoint behavior. Do not create tests or test cases.
