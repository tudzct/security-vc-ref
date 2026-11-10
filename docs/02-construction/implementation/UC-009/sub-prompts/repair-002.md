## Run context

- Use case: `UC-009 - Manage Wishlist`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-009-security-coding-prompt.md` (Approved)
- Repair iteration: `2`
- Repair ID and sub-prompt path: `repair-002 / docs/02-construction/implementation/UC-009/sub-prompts/repair-002.md`
- Category / trigger: `TECHNICAL / RUNTIME`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / unavailable / medium / standard`
- Error source: `docker compose up -d --wait` and bounded backend logs
- Error evidence: `Backend repeatedly exits with Missing required environment variables: WISHLIST_LIFETIME_SECONDS.`
- Error fingerprint: `runtime:missing-WISHLIST_LIFETIME_SECONDS-compose-wiring`
- Expected behavior / unmet requirement IDs: `Backend starts with its validated seven-day wishlist lifetime; no Prompt E SR status changes.`
- Source revision before repair: `sha256:bf5c79b0a897be72848b2db73c0da33100eff59a8d7c4d227c0bb41123e5a5e2`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-26T21:09:58.4040945+07:00 / 1793023798408`

## Objective

Pass the already defined and validated `WISHLIST_LIFETIME_SECONDS` setting from the Compose environment into the backend container, retaining the approved value of 604800 seconds.

## Mandatory boundaries

- Change only the backend environment mapping in `finalsource/compose.yaml`.
- Use the existing `.env`/`.env.example` name and approved 604800-second fallback.
- Do not change code, schema, API behavior, security scope, secrets or unrelated environment variables.
- Do not create or run tests or test cases.

## Required completion

Validate Compose configuration, rebuild/recreate only as necessary, and require healthy backend/frontend/MySQL runtime evidence. Preserve immutable first-pass audit results.
