# Bug-fixing Sub-prompt

## Run context

- Use case: UC-014 - View and Manage Browsing History
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-014-security-coding-prompt.md` (Approved)
- Repair iteration: 7
- Repair ID and sub-prompt path: `repair-007 / docs/02-construction/implementation/UC-014/sub-prompts/repair-007.md`
- Category / trigger: Security / SECURITY_REVIEW
- Error source: source audit of frozen `SR-UC-014-A09-03` / `SEC-A09-03` / CWE-778
- Error evidence: The browsing history service and controller emitted no scoped security events for authenticated history operations, authentication denials, or history revision conflicts.
- Error fingerprint: `UC014_BROWSING_HISTORY_SECURITY_EVENTS_NOT_LOGGED`
- Requirement IDs: `SR-UC-014-A09-03`
- Source revision before repair: `sha256:9cf3e3cd44f89fc34cc7d99709192369b8f610e0f8366b32683a31d4fbdaeca6`
- Requested model: Luna Medium (`gpt-5.6-luna`), Medium / Standard; effective telemetry unavailable
- Dedicated timing method: `system_timestamp_delta`
- Automatic start: `2026-12-04T03:09:34.567+07:00 / 1796328574568`

## Objective

Log the scoped security-related successes and failures using stable event names and outcomes without recording session tokens, customer identifiers, search terms, product identifiers, or history payloads.

## Mandatory boundaries

- Do not change the public API, authorization, ownership, schema, or UC behavior.
- Keep security events limited to authentication denial, history revision conflict, and successful history operations.
- Do not add dependencies or tests/test cases.

## Required completion

Build BE, run targeted lint, rebuild the Compose backend, and inspect bounded runtime/log evidence for an authenticated success and an authentication denial. Capture the end timestamp after evidence collection, then append one security repair record while preserving `first_pass_security`.
