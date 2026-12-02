# Bug-fixing Sub-prompt

## Run context

- Use case: UC-006 — Manage Shopping Cart
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-006-security-coding-prompt.md`
- Repair iteration: 1
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-006/sub-prompts/repair-001.md`
- Category / trigger: technical / compile
- Repair model requested/effective ID, snapshot, reasoning effort/mode: requested `gpt-5.6-luna`, medium, standard; effective telemetry unavailable
- Error source: first-pass NestJS build and lint
- Error evidence: `npm run build` reported TS2322 twice in `cart.service.ts` because `MutationResult.browserToken` received `string | undefined`; `npm run lint` reported unused `_query` in `cart.controller.ts`.
- Error fingerprint: `UC006-BE-CART-TOKEN-UNDEFINED-AND-UNUSED-QUERY`
- Expected behavior / unmet requirement IDs: restore strict TypeScript build and consume query input while rejecting all query parameters; no security SR is directly repaired
- Source revision before repair: `sha256:5031814ab07745c91054a1c5c5834d3a77b183aa4aa77219b906e6261fe7460a`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-03T01:31:04.831+07:00 / 1796236264831`

## Objective

Correct the token narrowing in cart mutations and explicitly reject query parameters on `GET /api/v1/cart`, preserving all approved UC behavior and API shape.

## Mandatory boundaries

- Change only `finalsource/be/src/cart/cart.service.ts` and `finalsource/be/src/cart/cart.controller.ts`.
- Do not change business rules, API contracts, schema, ownership policy or UI.
- Do not weaken validation or add dependencies.
- Do not create or run tests/test cases.

## Completion evidence

- Root cause: mutation methods passed an optionally typed cookie value to a required string result; GET cart accepted an unused query DTO without rejecting unknown query keys.
- Correction: both mutation methods validate or mint a definite 256-bit base64url token before cart lookup; the controller rejects every non-empty query object with a safe 400 domain error.
- Files changed: `finalsource/be/src/cart/cart.service.ts`, `finalsource/be/src/cart/cart.controller.ts`.
- Source revision after repair: `sha256:ebde1ca43e8f68e190b1be9c1b60fa7358138aeb40cf9af3ad2b24ba4ca6934e`.
- BE build: passed.
- BE lint: UC-006 cart files are clear; full lint still reports 30 pre-existing errors confined to `finalsource/be/src/auth/`.
- Automatic end ISO / epoch milliseconds: `2026-12-03T01:31:59.537+07:00 / 1796236319538`.
- Duration: 54.707 seconds.
