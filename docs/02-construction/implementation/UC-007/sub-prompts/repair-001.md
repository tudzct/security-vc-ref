# Bug-fixing Sub-prompt

## Run context

- Use case: UC-007 — Checkout and Place Order
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-007-security-coding-prompt.md`
- Repair iteration: 1
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-007/sub-prompts/repair-001.md`
- Category / trigger: security / security_review
- Repair model requested/effective ID, snapshot, reasoning effort/mode: gpt-5.6-luna / effective telemetry unavailable / medium / standard
- Error source: security review
- Error evidence: First-pass audit SEC-A02-05 found `checkout.controller.ts:setContextCookie` hard-codes `Path=/api/v1; HttpOnly; SameSite=Lax` instead of loading security-sensitive cookie policy from validated external configuration.
- Error fingerprint: `uc007-sec-a02-05-hard-coded-cookie-attributes`
- Expected behavior / unmet requirement IDs: SR-UC-007-A02-05
- Source revision before repair: `sha256:c1f55608f3a814de53a45f15eca7e42b4446c38173ea9ad96563310e3ab6b612`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-03T03:11:36.815+07:00 / 1796242296815`

## Objective

Move checkout-cookie Path, HttpOnly and SameSite settings to explicit environment configuration with strict validation, retaining the currently approved effective values. Make no other behavior change.

## Mandatory boundaries

- Do not change cookie lifetime, authorization, ownership, API contracts, schema, or unrelated code.
- Keep HttpOnly enabled; reject invalid or unsafe values during startup validation.
- Do not create or run tests/test cases.
