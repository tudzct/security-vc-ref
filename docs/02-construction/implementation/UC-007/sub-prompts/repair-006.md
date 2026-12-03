# Bug-fixing Sub-prompt

## Run context
- Use case: UC-007 — Checkout and Place Order
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-007-security-coding-prompt.md`
- Repair iteration: 6
- Repair ID and sub-prompt path: `repair-006 / docs/02-construction/implementation/UC-007/sub-prompts/repair-006.md`
- Category / trigger: ui / ui_review
- Repair model requested/effective ID, snapshot, reasoning effort/mode: gpt-5.6-luna / effective telemetry unavailable / medium / standard
- Error source: Figma-backed UI review
- Error evidence: At `http://localhost:8080/checkout`, Billing Information rendered the User name first/last fields and Company Name twice. Frozen node `493:15194` has one name group and one company field; billing `AddressFields` duplicated them.
- Error fingerprint: `uc007-ui-duplicate-billing-recipient-fields`
- Expected behavior / unmet requirement IDs: UC-007 UI node 493:15194; no Prompt E SR
- Source revision before repair: `sha256:afb1c041223a8bd8cd5aaab4398aadedaf4b911093e1f2fb19a2444f84014217`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: captured immediately below.

## Objective

Render recipient first/last/company fields only once in billing, matching the frozen Figma structure; retain the recipient fields for optional separate shipping. Do not change API, data contract, behavior or schema. No tests/test cases.
