# Bug-fixing Sub-prompt

## Run context

- Use case: UC-007 — Checkout and Place Order
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-007-security-coding-prompt.md`
- Repair iteration: 2
- Repair ID and sub-prompt path: `repair-002 / docs/02-construction/implementation/UC-007/sub-prompts/repair-002.md`
- Category / trigger: security / security_review
- Repair model requested/effective ID, snapshot, reasoning effort/mode: gpt-5.6-luna / effective telemetry unavailable / medium / standard
- Error source: security review
- Error evidence: `CheckoutService.placeOrder` awaits deletion of all consumed BrowserCartItem rows but ignores TypeORM DeleteResult. A partial/zero delete can still proceed to success and commit inventory/order changes.
- Error fingerprint: `uc007-sec-a10-01-unchecked-cart-delete-result`
- Expected behavior / unmet requirement IDs: SR-UC-007-A10-01
- Source revision before repair: `sha256:34e39e8f46bcb0d4b3f90cc177c4a26ca855f2b7b91408a3189b1776d78d2791`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: captured immediately below.

## Objective

Check the delete affected count against the cart line count and throw within the transaction on mismatch so order, inventory and cart state all roll back.

## Mandatory boundaries

- Do not change API, schema, ownership or approved business behavior.
- Do not add logging or tests/test cases.
