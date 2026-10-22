# Bug-fixing Sub-prompt — repair-003

## Run context

- Use case: `UC-001 - Register Account and Verify Email`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md`
- Repair iteration: `3`
- Repair ID: `repair-003`
- Category / trigger: `technical / compile`
- Error evidence: `TS7016 at auth.service.ts:3 — no declaration file for module bcrypt.`
- Error fingerprint: `TS7016:BCRYPT_DECLARATION_MISSING`
- Expected behavior / unmet requirement IDs: `Backend TypeScript compile succeeds; no SR directly changed.`
- Source revision before repair: `sha256:ab9726e04e5bb78230e3dfd2b5f55b89028f6d5f301fba415459f4d5f77bcf8a`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-18T23:34:51.488+07:00 / 1792341291489`

## Objective

Supply the smallest accurate local TypeScript declaration for the single bcrypt API used by this UC.

## Mandatory boundaries

- Do not change password hashing behavior, cost, dependencies, API, schema, or runtime code.
- Do not create or run tests or test cases.

## Required completion

Re-run the backend Docker build and confirm fingerprint `TS7016:BCRYPT_DECLARATION_MISSING` is absent, then capture timing and append audit telemetry.
