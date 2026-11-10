# UC-006 repair-003 — Mobile cart table overflow

- Run: `RUN-UC006-006`
- Category: `ui`
- Source before: `finalsource_sha256:f0ec4a8cd088ee87250d8ecc778bc32d7ff679eb5c7256b1db02c30f6cbe780b`
- Model assignment: `gpt-5.6-sol`, medium, standard

## Evidence

Runtime browser screenshot at the available 373px viewport shows the cart table constrained to a 760px minimum width. Price/quantity/subtotal are clipped and the main panel displays a horizontal scrollbar.

## Bounded correction

At mobile width, remove the fixed table minimum, hide the desktop heading row, and render each item as a wrapped card with the product spanning the row and price/quantity/subtotal below it. Preserve desktop layout and all behavior. Rebuild and visually recheck `/cart`.

## Non-goals

Do not change API calls, cart state, prices, quantity rules, desktop composition, Figma mapping, or security behavior.
