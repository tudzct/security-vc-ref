# Bug-fixing Sub-prompt — repair-003

## Run context

- Use case: `UC-002 - Register`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-002-security-coding-prompt.md`
- Repair iteration: `3`
- Repair ID and sub-prompt path: `repair-003 / docs/02-construction/implementation/UC-002/sub-prompts/repair-003.md`
- Category / trigger: `security / runtime`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / low / standard`
- Error source: `Docker runtime header inspection`
- Error evidence: `GET http://127.0.0.1:8092/register returned Cache-Control: no-store but no X-Frame-Options or Content-Security-Policy header.`
- Error fingerprint: `SR-UC-002-A06-06:nginx-location-add-header-shadowing`
- Expected behavior / unmet requirement IDs: `SR-UC-002-A06-06`
- Source revision before repair: `88a444db2062d6e6cffceb43a1b01044f64877ca`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-05T23:26:11.198+07:00 / 1791217571199`

## Objective

Restore the existing anti-framing and CSP controls on the SPA document response while preserving `Cache-Control: no-store`.

## Mandatory boundaries

- Change only the Nginx response-header configuration needed for the observed registration page response.
- Preserve the existing CSP directives and security-header values.
- Do not change API, schema, application behavior or unrelated asset caching.
- Do not add or run tests.

## Required completion

Rebuild the frontend image, inspect `/register` response headers, capture the resulting source revision and repair end timestamp, then update only the current security assessment while preserving `first_pass_security`.
