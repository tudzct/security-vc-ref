# UC-002 Bug-fixing Sub-prompt — repair-001

## Run context

- Parent: `docs/02-construction/coding-prompts/UC-002-security-coding-prompt.md`
- Category / trigger: `technical` / `lint`
- Error fingerprint: `eslint-typescript:auth-service:bcrypt-hash-unresolved-type`
- Evidence: backend ESLint reports unsafe assignment/call at `auth.service.ts:49-50` where `bcrypt.hash` is absent from the local bcrypt declaration.
- Requirement IDs: none; this is not a direct SR repair.
- Source revision before repair: `361f9f21cd3a8ecfdba215d06d4addf1b9b583867c8842e688c3413af1455c03`
- Requested repair model: `gpt-5.6-sol`, effort `low`, mode `standard`.
- Timing: `system_timestamp_delta`; start `2026-08-14T22:07:55.963+07:00` / `1786720075963`.

## Objective and boundaries

Add only the missing async bcrypt `hash` signature to the existing narrow local type declaration, matching the already-installed API used by UC-002. Do not change runtime logic, dependencies, public API, schema, authorization, validation, hashing cost, or unrelated code. Run only backend lint and build; create/run no tests or test cases. Preserve immutable first-pass audit values.
