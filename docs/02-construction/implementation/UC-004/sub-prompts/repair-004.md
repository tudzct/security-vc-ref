# Bug-fixing Sub-prompt — repair-004

## Run context

- Use case: `UC-004 - Browse, Search and Filter Products`
- Repair ID: `repair-004`
- Category / trigger: `technical / compile`
- Requested model: `gpt-5.6-sol / medium / standard`; effective telemetry unavailable
- Error evidence: Docker frontend build reports four `TS2339` errors because the inferred literal union for `pricePresets` does not expose optional `minPrice` and `maxPrice` on every member.
- Error fingerprint: `TS2339-PRICE-PRESET-OPTIONAL-BOUNDS`
- Source revision before repair: `finalsource_sha256:e04acdfc7cf70ab2e6e47efbca89bb7548b07c778079a3cd81c80570fb70bfa4`
- Start: `2026-10-25T11:04:59.208+07:00 / 1792901099208`

## Objective

Give the existing price preset collection one readonly interface whose two bounds are optional.

## Boundaries

Do not change preset labels/values, URL behavior, API behavior, UI layout, dependencies, or unrelated source. Do not create or run tests.

## Completion

Rerun the bounded frontend Docker build and confirm `TS2339` is absent.
