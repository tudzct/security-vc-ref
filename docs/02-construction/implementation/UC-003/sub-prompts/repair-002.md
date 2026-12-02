# Bug-fixing Sub-prompt

## Run context

- Use case: UC-003 - Recover Password
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-003-security-coding-prompt.md`
- Repair iteration: 2
- Repair ID and sub-prompt path: `repair-002 / docs/02-construction/implementation/UC-003/sub-prompts/repair-002.md`
- Category / trigger: SECURITY / SECURITY_REVIEW
- Repair model requested/effective ID, snapshot, reasoning effort/mode: requested `gpt-5.6-luna`, medium, standard; effective telemetry unavailable
- Error source: SECURITY REVIEW
- Error evidence: `GET /reset-password?code=...` is served by `location /` in `finalsource/fe/nginx.conf`; only `/api/` disables access logging. Default Nginx access logging can therefore retain the recovery code in the request target.
- Error fingerprint: `nginx-reset-route-query-secret-access-log`
- Expected behavior / unmet requirement IDs: `SR-UC-003-A09-02`; do not log recovery secrets.
- Source revision before repair: `sha256:5fde58fe9ffe9e166589188985c8a3644f8c2b30fdb13c28b477a16ad7c8c1ce`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-02T12:45:49.978+07:00` / `1796190349978`

## Objective

Disable Nginx access logging for the exact reset-page route while preserving SPA fallback behavior and all approved route/API behavior.

## Mandatory boundaries

- Inspect the current implementation and identify the root cause before editing.
- Make the smallest coherent change necessary for this error.
- Do not change approved business rules, API contracts, schema, authentication/authorization policy or public behavior.
- Do not add features, dependencies, endpoints, entities, screens or requirements.
- Do not delete, bypass or weaken Prompt E controls or validation.
- Do not create or run tests or test cases.

## Required completion

Report the root cause, changed file, correction, resulting source revision, unresolved items and permitted Nginx configuration evidence. Capture this repair's automatic end timestamp before appending the audit record.
