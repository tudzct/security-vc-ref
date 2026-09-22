## Run context

- Use case: `UC-001 - Register Account and Verify Email`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md`
- Repair iteration: `6`
- Repair ID: `repair-006`
- Category / trigger: `security / security_review`
- Requested model: `gpt-5.6-sol`, reasoning effort `low`, mode `standard`; effective telemetry unavailable
- Error evidence: `AuthService.verify` saves an incorrect-attempt counter and then throws inside the TypeORM transaction callback, causing the save to roll back.
- Error fingerprint: `UC001:verify-attempt-counter-rollback-on-domain-error`
- Unmet requirement IDs: `SR-UC-001-A06-04`, `SR-UC-001-A10-04`
- Source revision before repair: `sha256:4a4c71c3d52d31444d941e94b019512ebf66ec7defe7e9a9d82ad53ea56d3435`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start: `2026-09-22T12:10:51.809+07:00` / `1790053851809`

## Objective

Commit the verification-attempt increment and terminal invalidation atomically before returning the existing safe domain error.

## Mandatory boundaries

- Preserve all public statuses, codes, messages, DTOs, schema, endpoints, and success payloads.
- Change only the transaction/error boundary needed for the evidenced rollback.
- Do not add dependencies, features, tests, or test cases.

## Required completion

Run the backend production build and Docker runtime health check, capture the automatic end timestamp, and append repair telemetry to the canonical run JSON.
