# Bug-fixing Sub-prompt

## Run context

- Use case: UC-002 — Sign In
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-002-security-coding-prompt.md` (Approved)
- Approved schema decision: `docs/02-construction/implementation/UC-002/schema.json`
- Repair iteration: 2
- Repair ID and sub-prompt path: `repair-002 / docs/02-construction/implementation/UC-002/sub-prompts/repair-002.md`
- Category / trigger: `security / runtime`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: requested `gpt-5.6-luna`, `medium`, `standard`; effective telemetry unavailable.
- Error source: Current-source Docker Compose login flow
- Error evidence: Local synthetic account was created and email-verified. `POST /api/v1/auth/login` returned the safe HTTP 503 response. The backend emitted only `auth.rate_limit`, action `LOGIN`, outcome `unavailable`. MySQL `SHOW CREATE TABLE rate_limit_events` shows `chk_rate_limit_events_action_group` allows `REGISTER_OR_RESEND` and `VERIFY` only, while `RateLimitService.reserveLoginAttempts()` inserts `LOGIN`.
- Error fingerprint: `MYSQL-CHECK-chk_rate_limit_events_action_group-rejects-LOGIN`
- Expected behavior / unmet requirement IDs: Make the approved login limiter executable by expanding the existing action-group CHECK to allow `LOGIN`; preserve `REGISTER_OR_RESEND` and `VERIFY`, approved attempt limits, API responses, and stored data. Direct SR: `SR-UC-002-A07-03`.
- Source revision before repair: `sha256:59ccd8c7ecb44a22321c3fabeabff74093f33bece23e4f366eb475ff9ae3fd47`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-02T11:04:13.210+07:00` / `1796184253211`.

## Objective

Implement only the researcher-approved additive schema correction in `schema.json`, so the existing rate-limit table accepts the new `LOGIN` action group.

## Mandatory boundaries

- Use the exact approved schema contract and approval provenance; do not change any other schema or behavior.
- Add a reviewable TypeORM migration, include it in the existing migration list, preserve `synchronize: false`, and apply it through the Docker Compose runtime.
- Do not delete or rewrite existing rate-limit/customer data. Keep existing action-group values and indexes/foreign keys.
- Do not modify approved API contracts, authentication, limiter policy, unrelated UI, dependencies, or generate/run tests.

## Root cause and correction

The existing MySQL CHECK constraint rejects the `LOGIN` value required by the approved login limiter, so its fail-closed path returns HTTP 503 before password verification. Replace that constraint with an equivalent one that additionally allows `LOGIN`. Rollback must restore the old CHECK only after retained `LOGIN` events have expired.

## Completion evidence

Build the backend with Docker Compose, apply the migration through the configured migration runner, verify the resulting CHECK definition without selecting customer data, and re-run the authorized local sign-in flow. Capture the end timestamp and resulting source revision before appending repair telemetry.


- Automatic end ISO / epoch milliseconds: `2026-12-02T11:08:15.231+07:00` / `1796184495231`.
- Duration: `242.020` seconds.
- Source revision after repair: `sha256:f1f7ee41ab7146c6aabba109e703aa3d005ec33aa57e1518ff5980cb3a9c3024` (SHA-256 over sorted relative paths and file bytes under `finalsource/`, excluding `.git` and `node_modules`).
- Result: migration compiled and applied; MySQL now permits LOGIN. The public login flow still returned HTTP 503, so this repair is unresolved. A rolled-back SQL diagnostic using synthetic scope hashes successfully inserted LOGIN events; no persistent diagnostic rows remain.
