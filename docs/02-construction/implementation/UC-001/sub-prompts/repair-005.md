# Bug-fixing Sub-prompt — repair-005

## Run context

- Use case: `UC-001 - Register Account and Verify Email`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md`
- Repair iteration / ID: `5 / repair-005`
- Category / trigger: `technical / compile`
- Error evidence: `TS2322 at auth.service.ts:166 — resend limit array is inferred as REGISTER_IP/ip and rejects REGISTER_EMAIL/email.`
- Error fingerprint: `TS2322:RESEND_LIMIT_ARRAY_NARROW_INFERENCE`
- Expected behavior / unmet requirement IDs: `Typed resend limits accept the two approved limit domains; no SR directly changed.`
- Source revision before repair: `sha256:295684f2e44c1feb275b4ac33d43b0841ca0e974b55bbbf2d2fb71f2e7a0cca0`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-18T23:36:47.536+07:00 / 1792341407536`

## Objective

Annotate the resend rate-limit collection with the service's existing request contract.

## Mandatory boundaries

- Preserve all scopes, domains, thresholds, windows and ordering.
- Do not change public API, schema, security behavior, or create tests.

## Required completion

Re-run the backend Docker build and verify this TS2322 fingerprint is absent, then append repair telemetry.
