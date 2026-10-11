# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-013 - View Goals`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-013-security-coding-prompt.md / approved`
- Repair iteration: `2`
- Repair ID and sub-prompt path: `repair-002 / docs/02-construction/implementation/UC-013/sub-prompts/repair-002.md`
- Category / trigger: `security / security_review`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / unavailable / low / standard`
- Error source: `security review`
- Error evidence: `JwtAuthGuard rejects invalid or expired credentials before GoalsService executes, while HttpExceptionFilter contains no rejection event for /api/v1/goals.`
- Error fingerprint: `SEC-A09-03:goals-authentication-rejection-not-logged`
- Expected behavior / unmet requirement IDs: `SR-UC-013-A09-03`
- Source revision before repair: `sha256:137c8b308d6d18751b89d89e42da7a91bda1227916ddd90ededf9271f4089902`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-11T21:26:36.782+07:00 / 1791728796782`

## Objective

Add a safe, constant audit event for authentication rejection on the existing protected Goals endpoint.

## Mandatory boundaries

- Make the smallest coherent change necessary for SR-UC-013-A09-03.
- MUST NOT change authentication, authorization, ownership, API response, database schema, or public behavior.
- MUST NOT log tokens, headers, user identifiers, payloads, exception messages, or financial data.
- Preserve existing logging and unrelated user changes.
- Generate source-code corrections only. Do not create or run tests or test cases.

## Required completion

Rerun backend lint and build, inspect the new log sink, capture the post-repair source revision and automatic end timestamp, then append repair telemetry and rescore only the current security snapshot.
