# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-007 - Checkout and Place Order`
- Repair ID: `repair-003`
- Category / trigger: `flow / runtime`
- Model: requested `gpt-5.6-sol`, medium, standard; effective telemetry unavailable
- Evidence: browser loaded two UC-06 cart items, but quote creation returned `Your cart is empty.` because the pre-UC-007 cookie remained scoped to `/api/v1/cart`.
- Error fingerprint: `runtime:legacy-cart-cookie:path-does-not-reach-checkout`
- Source revision before: `d9c8a95d0438df9a116dd1f1185e24ccbc20856fffb7a95abf88ed1293ae3595`
- Start: `2026-10-25T21:33:40.153+07:00 / 1792938820154`

## Objective

On an authenticated cart-cookie read, reissue the same verified opaque signed value with the approved `/api/v1` cookie path so existing UC-06 browser contexts can reach checkout.

## Non-goals

Do not change token material, ownership, expiry, API payloads, schema, pricing, UI, tests, or Prompt E controls.
