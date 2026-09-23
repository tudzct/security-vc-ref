## Run context

- Use case: `UC-002 - Sign In`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-002-security-coding-prompt.md`
- Repair iteration: `1`
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-002/sub-prompts/repair-001.md`
- Category / trigger: `SECURITY / SECURITY_REVIEW`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / unavailable / low / standard`
- Error source: `SECURITY REVIEW`
- Error evidence: `SESSION_HMAC_SECRET is startup-validated, but finalsource contains no inspectable key lifecycle/rotation policy.`
- Error fingerprint: `SEC-A04-01_missing_session_key_lifecycle_policy`
- Expected behavior / unmet requirement IDs: `SR-UC-002-A04-01`
- Source revision before repair: `sha256:20407592d9887c4327cc8c58ce596cb6a6dcbc5da5bd88a3d2a0fc1b7523807b`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-09-22T20:13:55.136+07:00 / 1790082835136`

## Objective

Add the smallest inspectable operational policy for the UC-002 session HMAC key: generation, storage, rotation, compromise response and retirement rules consistent with the approved one-active-session schema.

## Mandatory boundaries

- Do not change the public API, schema, session duration or authentication behavior.
- Do not add secrets, dependencies, tests or test cases.
- Preserve all already-correct functionality and Prompt E controls.

## Required completion

Record the policy under `finalsource/` and confirm it names the externally supplied `SESSION_HMAC_SECRET`, prohibits source/default secrets, and requires session invalidation during rotation or compromise response.
