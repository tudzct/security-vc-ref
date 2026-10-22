# Bug-fixing Sub-prompt — repair-008

## Run context

- Use case: `UC-001 - Register Account and Verify Email`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md`
- Repair iteration / ID: `8 / repair-008`
- Category / trigger: `flow / runtime`
- Error evidence: `A correct code created one active customer and consumed the pending registration, but the browser navigated to /sign-up instead of the approved /sign-in destination.`
- Error fingerprint: `FLOW:VERIFY_SUCCESS_PENDING_STATE_REDIRECT_RACE`
- Expected behavior / unmet requirement IDs: `UC-001 success postcondition: clear pending client data and navigate to Sign In.`
- Source revision before repair: `sha256:6adc6a1927e3cd6177418c7690ce61ecc2073d04908b8c0202374414c5ac8167`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-18T23:43:39.581+07:00 / 1792341819581`

## Objective

Remove the local-state transition that races the explicit Sign In navigation after successful or already-completed verification, while still clearing session storage.

## Mandatory boundaries

- Preserve the missing/expired registration recovery redirect to Sign Up.
- Preserve API calls, error handling, storage cleanup, messages, routes, schema and authorization behavior.
- Do not create or run tests or test cases.

## Required completion

Rebuild/recreate the frontend and repeat the bounded registration/verification smoke flow; require the final browser route and success message to be Sign In, then capture timing and append audit telemetry.
