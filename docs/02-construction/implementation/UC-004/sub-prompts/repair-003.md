# Bug-fixing Sub-prompt — repair-003

## Run context

- Use case: `UC-004 - Browse, Search and Filter Products`
- Repair ID: `repair-003`
- Category / trigger: `technical / compile`
- Requested model: `gpt-5.6-sol / medium / standard`; effective telemetry unavailable
- Error evidence: Docker backend build reports `TS4053` for both exported controller methods because their inferred return types reference non-exported `FilterPayload` and `ProductPayload` from `catalog.service.ts`.
- Error fingerprint: `TS4053-CONTROLLER-RETURN-TYPE-CANNOT-BE-NAMED`
- Source revision before repair: `finalsource_sha256:6de957070f1d6b34acf4c581029cf40b56e1acb4dc482788a192b322192cdd5f`
- Start: `2026-10-25T11:04:12.425+07:00 / 1792901052425`

## Objective

Export only the two existing response payload interfaces so declaration emission can name controller return types.

## Boundaries

Do not change response fields, endpoints, runtime behavior, schema, dependencies, or the independent frontend error. Do not create or run tests.

## Completion

Rerun the bounded backend Docker build and confirm `TS4053` is absent.
