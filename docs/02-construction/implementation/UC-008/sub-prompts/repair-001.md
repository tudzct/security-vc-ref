## Run context

- Use case: `UC-008 - Track Order`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-008-security-coding-prompt.md` (Approved)
- Repair iteration: `1`
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-008/sub-prompts/repair-001.md`
- Category / trigger: `SECURITY / SECURITY_REVIEW`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / unavailable / medium / standard`
- Error source: `SECURITY REVIEW`
- Error evidence: `finalsource/be/src/modules/cart/cart-token.service.ts hard-codes Max-Age=604800 and its lifetime is absent from validated application configuration.`
- Error fingerprint: `SEC-A02-05:browser-context-cookie-lifetime-hard-coded`
- Expected behavior / unmet requirement IDs: `SR-UC-008-A02-05`
- Source revision before repair: `sha256:aee7ee5192037cbd77c4ee84a53803728c307d9a5b1f62242efcf98c225fa657`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-26T10:38:32.224+07:00 / 1792985912224`

## Objective

Externalize the browser-context cookie lifetime into validated application configuration while preserving the approved seven-day default and all existing cookie integrity, SameSite, HttpOnly and production Secure behavior.

## Mandatory boundaries

- Change only application/environment configuration, Compose wiring, the example environment file and cookie lifetime retrieval.
- Keep the default and current runtime behavior at 604800 seconds.
- Do not change the public API, schema, ownership factors, cookie contents, signing, routes, UI, or any unrelated security constant.
- Do not create or run tests or test cases.

## Required completion

Confirm the value is parsed from `BROWSER_CONTEXT_LIFETIME_SECONDS`, validated as a safe bounded integer, supplied by Compose, and used for both cookie Max-Age and the matching UC-07/UC-08 retention window. Preserve immutable first-pass audit results and update only the current security assessment.
