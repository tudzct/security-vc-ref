# Bug-fixing Sub-prompt

## Run context
- Use case: UC-007 — Checkout and Place Order
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-007-security-coding-prompt.md`
- Repair iteration: 5
- Repair ID and sub-prompt path: `repair-005 / docs/02-construction/implementation/UC-007/sub-prompts/repair-005.md`
- Category / trigger: technical / lint
- Repair model requested/effective ID, snapshot, reasoning effort/mode: gpt-5.6-luna / effective telemetry unavailable / medium / standard
- Error source: backend ESLint
- Error evidence: `checkout.service.ts:179:38` reports the non-null assertion on `order!` is unnecessary (`@typescript-eslint/no-unnecessary-type-assertion`); control flow already narrows order after the explicit null guard.
- Error fingerprint: `uc007-lint-unnecessary-order-non-null-assertion`
- Expected behavior / unmet requirement IDs: none
- Source revision before repair: `sha256:17b2eda65f361ccafcadd756accd6129b37a14f1b2ac4f9969e448d75ca32318`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: captured immediately below.

## Objective

Remove only the redundant assertion and preserve the explicit null guard. Do not fix baseline auth lint. No tests/test cases.
