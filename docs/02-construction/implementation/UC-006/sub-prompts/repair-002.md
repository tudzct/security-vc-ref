# Bug-fixing Sub-prompt

## Run context

- Use case: UC-006 — Manage Shopping Cart
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-006-security-coding-prompt.md`
- Repair iteration: 2
- Repair ID and sub-prompt path: `repair-002 / docs/02-construction/implementation/UC-006/sub-prompts/repair-002.md`
- Category / trigger: ui / ui_review
- Repair model requested/effective ID, snapshot, reasoning effort/mode: requested `gpt-5.6-luna`, medium, standard; effective telemetry unavailable
- Error source: live Docker runtime UI inspection at `http://localhost:8080/cart`
- Error evidence: At the 1920 × 1504 desktop viewport, the compare-at and current prices in the 88px Price column overflow into the quantity control. At the default narrow viewport, the fixed four-column header and line grid collide and clip.
- Error fingerprint: `UC006-CART-PRICE-COLUMN-OVERFLOW-RESPONSIVE-GRID-COLLISION`
- Expected behavior / unmet requirement IDs: keep price, quantity and subtotal legible and separate across desktop and narrow viewports; no security SR is directly repaired
- Source revision before repair: `sha256:5f31ad68680322b57f841fb7b14285d90e9dbf9c9e207793a6724a3f49be305d`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-03T01:47:44.939+07:00 / 1796237264940`

## Objective

Make the cart's pricing and quantity presentation fit the available viewport. Keep the desktop table aligned, give narrow screens a readable stacked layout with explicit field labels, and prevent price text from intruding into quantity controls.

## Mandatory boundaries

- Change only `finalsource/fe/src/pages/cart/CartPage.tsx`.
- Preserve all approved text, API behavior, cart draft semantics, and interaction rules.
- Do not change business behavior, API contracts, schema, or security policy.
- Do not create or run tests/test cases.

## Completion evidence

- Root cause: the desktop Price column was too narrow for compare-at plus current price; the same fixed four-column layout was forced into narrow viewports.
- Correction: widen the desktop price column and stack its values; use one-column cart rows with visible Price, Quantity, and Sub-total labels below the medium breakpoint; stack footer actions on narrow screens.
- Files changed: `finalsource/fe/src/pages/cart/CartPage.tsx`.
- Source revision after repair: `sha256:217aee19ea004994267724b3b043c485208706cf46bb574f90726dd90a20b3b3`.
- FE build and lint: passed.
- Docker rebuild: FE and BE images built from current source; all four Compose services healthy.
- Desktop UI: price values no longer intrude into quantity controls at 1920 × 1504.
- Narrow UI: cart row fields render in a stacked layout at 375 × 812.
- Same-variant add: runtime showed one line with quantity 02 and total quantity 2.
- Automatic end ISO / epoch milliseconds: `2026-12-03T01:51:18.639+07:00 / 1796237478639`.
- Duration: 213.699 seconds.
