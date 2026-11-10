# Bug-fixing Sub-prompt — repair-006

## Run context

- Use case: `UC-001 - Register Account and Verify Email`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md`
- Repair iteration / ID: `6 / repair-006`
- Category / trigger: `technical / compile`
- Error evidence: `TS4053 on three AuthController methods — inferred public return types reference non-exported service interfaces.`
- Error fingerprint: `TS4053:AUTH_CONTROLLER_RETURN_TYPES_NOT_NAMEABLE`
- Expected behavior / unmet requirement IDs: `Nest declaration emit can name the existing response types; no SR directly changed.`
- Source revision before repair: `sha256:e471e1d63ec8023557010380d55f5e6c022adfad3e69800a91cc8a18b1506a51`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-18T23:37:33.372+07:00 / 1792341453372`

## Objective

Export the two existing service response interfaces so declaration emit can name controller return types.

## Mandatory boundaries

- Do not change response shapes, methods, routes, statuses, schema, or behavior.
- Do not create or run tests or test cases.

## Required completion

Re-run the backend Docker build and verify TS4053 is absent and compilation succeeds, then append repair telemetry.
