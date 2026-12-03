# Bug-fixing Sub-prompt

## Run context
- Use case: UC-007 — Checkout and Place Order
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-007-security-coding-prompt.md`
- Repair iteration: 3
- Repair ID and sub-prompt path: `repair-003 / docs/02-construction/implementation/UC-007/sub-prompts/repair-003.md`
- Category / trigger: technical / lint
- Repair model requested/effective ID, snapshot, reasoning effort/mode: gpt-5.6-luna / effective telemetry unavailable / medium / standard
- Error source: backend ESLint
- Error evidence: `checkout.service.ts:48:11` reports `AddressColumns` is defined but never used (`@typescript-eslint/no-unused-vars`).
- Error fingerprint: `uc007-lint-unused-address-columns-interface`
- Expected behavior / unmet requirement IDs: none
- Source revision before repair: `sha256:6bf4ab2e4c2a5d5228823c3e585d1401183be0fc1a55f25b55981770336db6db`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: captured immediately below.

## Objective
Remove only the unused interface; do not alter behavior or other lint findings. No tests/test cases.
