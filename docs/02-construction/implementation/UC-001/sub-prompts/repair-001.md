# Bug-fixing Sub-prompt — repair-001

## Run context

- Use case: `UC-001 - Register Account and Verify Email`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md`
- Repair iteration: `1`
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-001/sub-prompts/repair-001.md`
- Category / trigger: `security / security_review`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / unavailable / medium / standard`
- Error source: `security review`
- Error evidence: `SEC-A06-03 is unmet: finalsource/fe/nginx.conf and finalsource/be/src/main.ts do not emit a no-store policy for sensitive form pages and auth API responses.`
- Error fingerprint: `SEC-A06-03:SENSITIVE_AUTH_RESPONSES_MISSING_NO_STORE`
- Expected behavior / unmet requirement IDs: `SR-UC-001-A06-03`
- Source revision before repair: `sha256:d9f8a40d30455d7f8ea5393661e1d50b090f5f1dd06c01910aa0e5a0c2aacdbe`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-18T23:27:25.992+07:00 / 1792340845992`

## Objective

Add an explicit `Cache-Control: no-store` policy to browser-facing application documents and backend responses without changing API payloads, routes, business rules, or static fingerprinted asset caching.

## Mandatory boundaries

- Change only the response cache policy in the frontend Nginx configuration and backend response middleware.
- Preserve immutable asset caching, API contracts, response bodies, validation and authorization behavior.
- Do not create or run tests or test cases.

## Required completion

Inspect the edited configuration/source, confirm sensitive application/API responses are marked `no-store`, capture the resulting source revision and automatic end timestamp, then update the canonical run audit while preserving the frozen first-pass snapshot.
