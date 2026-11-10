# Bug-fixing Sub-prompt repair-001

## Run context

- Use case: `UC-019 - Submit a Support Request`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-019-security-coding-prompt.md`
- Repair ID: `repair-001`
- Category / trigger: `technical / compile`
- Requested model: `gpt-5.6-sol`, reasoning `medium`, mode `standard`; effective telemetry unavailable from the local runner
- Error evidence: backend `npm run build` reports `TS4053` at `src/modules/support/support.controller.ts:12`: the exported controller method's inferred return type uses non-exported `SupportReceipt` from `support.service.ts`.
- Error fingerprint: `be-ts4053-support-controller-private-receipt-type`
- Affected requirement IDs: none; this is an execution-enabling type declaration defect.
- Source revision before repair: `sha256:fff8e39a9616e73aed1d254096dc6d5be9143931f1c8ad964363e069332fcfbe`
- Timing method: `system_timestamp_delta`
- Start: `2026-10-30T16:04:48.052+07:00` / `1793351088052`

## Objective

Make the existing support service/controller return types nameable by TypeScript declaration emit without changing runtime behavior or the public API.

## Boundaries

- Export only the existing type contracts needed by the public method.
- Do not change validation, persistence, status codes, envelopes, schema, UI, security controls, or unrelated files.
- Run only the backend build that exposed the error. Do not create or run tests.
