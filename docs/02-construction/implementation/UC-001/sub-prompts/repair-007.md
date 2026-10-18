# Bug-fixing Sub-prompt — repair-007

## Run context

- Use case: `UC-001 - Register Account and Verify Email`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md`
- Repair iteration / ID: `7 / repair-007`
- Category / trigger: `security / runtime`
- Error evidence: `GET http://127.0.0.1:8080/sign-up returned Cache-Control: no-store but no X-Frame-Options header because location-level add_header replaced inherited server-level headers.`
- Error fingerprint: `SEC-A06-06:NGINX_LOCATION_DROPS_ANTI_FRAMING_HEADER`
- Expected behavior / unmet requirement IDs: `SR-UC-001-A06-06`
- Source revision before repair: `sha256:dda659b806250926d01be98d8bbdc60fa4952dff291304ed24ae8e9adc41f481`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-18T23:40:45.410+07:00 / 1792341645411`

## Objective

Restore the existing frontend security headers in every Nginx location that defines its own `add_header`, while preserving `no-store` for application documents and immutable caching for fingerprinted assets.

## Mandatory boundaries

- Do not alter routes, UI, response bodies, backend behavior, schema, or cache classifications.
- Reuse the already-approved header values; do not add unrelated policy.
- Do not create or run tests or test cases.

## Required completion

Rebuild/recreate the frontend container and confirm the Sign Up response contains both `Cache-Control: no-store` and `X-Frame-Options: DENY`, then capture timing and append audit evidence.
