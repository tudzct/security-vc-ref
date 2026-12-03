# Bug-fixing Sub-prompt

## Run context

- Use case: UC-009 — Manage Wishlist
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-009-security-coding-prompt.md` (Approved; config checksum `sha256:e5590ed0e0f9d93ad3874c1f21800f95d1b3a0ecbd18076c655ab4366f3af414`)
- Repair iteration: 1
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-009/sub-prompts/repair-001.md`
- Category / trigger: `flow / flow_review`
- Requested repair model: `gpt-5.6-luna`, medium, standard; effective model/snapshot unavailable from local runner telemetry
- Error source: flow review
- Error evidence: At `/shop`, `finalsource/fe/src/pages/shop/ShopPage.tsx` rendered the product detail action as a disabled button with title `Product details belong to another use case`. The immutable UC-009 requires `/shop` and `/products/:slug` to be available and requires UC-04 cards without an explicit complete variant to navigate to product details before saving. The empty Wishlist's Browse products link led to `/shop`, but no visible product card action could reach `/products/:slug`; the required Add to Wishlist control was therefore not reachable through the normal catalog flow.
- Error fingerprint: `flow:uc009-shop-product-details-disabled`
- Expected behavior / unmet requirement IDs: UC-009 main-flow steps 1–2; alternative A.4; UI Integration (UC-04 cards navigate to details before saving). No Prompt E SR directly affected.
- Source revision before repair: `sha256:c063da87c8e0f4e7ef67378417460232445ecf8c33cedeeaab1c07b8dbd8bc3a`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch: `2026-12-03T14:03:17.355+07:00 / 1796281397356`

## Objective

Make the existing product card's View details action navigate to `/products/:slug`, preserving the selected product identity and leaving variant selection to UC-05. Keep Add to cart disabled in UC-04 scope.

## Mandatory boundaries

- Change only the inaccessible product detail navigation evidenced above.
- Do not change APIs, schema, authorization, product selection rules or any immutable UC.
- Do not create or run tests/test cases.
