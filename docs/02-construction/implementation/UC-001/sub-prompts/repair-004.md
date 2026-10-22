# Bug-fixing Sub-prompt — repair-004

## Run context

- Use case: `UC-001 - Register Account and Verify Email`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md`
- Repair iteration / ID: `4 / repair-004`
- Category / trigger: `technical / compile`
- Error evidence: `TS2339 at auth.service.ts:121 — AuthHttpException does not expose its code property.`
- Error fingerprint: `TS2339:AUTH_HTTP_EXCEPTION_CODE_MISSING`
- Expected behavior / unmet requirement IDs: `Backend can branch on the safe structured error code; no SR directly changed.`
- Source revision before repair: `sha256:70a0fbf547d1be67f8331336b4328059960658821c684ccd0c7eb2250de71d92`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-18T23:35:45.563+07:00 / 1792341345564`

## Objective

Expose the already-supplied safe error code as an immutable property of `AuthHttpException`.

## Mandatory boundaries

- Preserve every HTTP status, code, message and response envelope.
- Do not alter registration state decisions or create tests.

## Required completion

Re-run the backend Docker build and verify the TS2339 fingerprint is absent, then append repair telemetry.
