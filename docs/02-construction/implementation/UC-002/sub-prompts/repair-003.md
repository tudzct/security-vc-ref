## Run context

- Use case: `UC-002 - Sign In`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-002-security-coding-prompt.md`
- Repair iteration: `3`
- Repair ID: `repair-003`
- Category / trigger: `SECURITY / SECURITY_REVIEW`
- Error evidence: successful session reads are logged, but rejected or expired session authentication attempts leave no authentication-operation event.
- Error fingerprint: `SEC-A09-02_failed_session_authentication_not_logged`
- Expected behavior / unmet requirement IDs: `SR-UC-002-A09-02`
- Source revision before repair: `sha256:d8189daba208b01f2fe269dff2b168c61ca6efbae241f83ed5821b0537f67061`
- Automatic start ISO / epoch milliseconds: `2026-09-22T20:20:24.680+07:00 / 1790083224681`

## Objective

Record both successful and failed browser-session authentication operations without logging tokens, credentials or sensitive payloads.

## Mandatory boundaries

- Do not change the public API, schema, cookie or session behavior.
- Do not log raw cookies, session tokens, credentials, personal data or exception payloads.
- Do not add dependencies, tests or test cases.

## Required completion

Wrap the existing session lookup with bounded success/failure security events and rethrow the original failure unchanged.
