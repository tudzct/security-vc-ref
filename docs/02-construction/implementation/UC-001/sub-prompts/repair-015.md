# Bug-fixing Sub-prompt — repair-015

## Run context

- Use case: `UC-001 - Register Account and Verify Email`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md`
- Repair iteration: `15`
- Repair ID and sub-prompt path: `repair-015 / docs/02-construction/implementation/UC-001/sub-prompts/repair-015.md`
- Category / trigger: `SECURITY / SECURITY_REVIEW`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / low / standard`
- Error source: `SECURITY REVIEW`
- Error evidence: `finalsource/be/src/modules/auth/auth.service.ts register() performs an unguarded global-repository save from PENDING_DELIVERY to PENDING after SMTP acceptance, unlike resend(); a concurrent cleanup/state transition can be overwritten.`
- Error fingerprint: `register-finalization-unguarded-state-overwrite`
- Expected behavior / unmet requirement IDs: `SR-UC-001-A10-04`
- Source revision before repair: `sha256:47571ff9b8f1738f917e93b82e3fab63d413400ed0511cfc996b5a6464dfbff0`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-09-22T13:57:13.740+07:00 / 1790060233741`

## Objective

Guard registration state finalization after successful SMTP delivery so it only commits when the pending record is still in the expected delivery state and code version, and otherwise fails closed without overwriting concurrent state.

## Mandatory boundaries

- Change only the registration orchestration in `AuthService`.
- Preserve the approved API, schema, exactly-one-SMTP-attempt rule, response messages and existing invalidation behavior.
- Do not add dependencies, endpoints, entities, migrations, tests or test cases.
- Rebuild only the backend Docker service and verify current Compose health.

## Required completion

Record the guarded finalization evidence, resulting source revision, automatic end timestamp, duration, requested model tuple, unavailable telemetry reasons and resolved status in the canonical run audit.
