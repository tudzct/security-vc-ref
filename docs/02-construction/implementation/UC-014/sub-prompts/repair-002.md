# Bug-fixing Sub-prompt

## Run context

- Use case: UC-014 - View and Manage Browsing History
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-014-security-coding-prompt.md` (Approved)
- Repair iteration: 2
- Repair ID and sub-prompt path: `repair-002 / docs/02-construction/implementation/UC-014/sub-prompts/repair-002.md`
- Category / trigger: TECHNICAL / LINT
- Repair model requested/effective ID, snapshot, reasoning effort/mode: Luna Medium (`gpt-5.6-luna`), effective telemetry unavailable, Medium / Standard
- Error source: LINT
- Error evidence: `npm run lint` reports `react-hooks/exhaustive-deps` at `ProductDetailPage.tsx:218`: the effect reads `product.id` but depends on `product?.id`.
- Error fingerprint: `UC014_PRODUCT_VIEW_EFFECT_DEPENDENCY`
- Expected behavior / unmet requirement IDs: Prompt C, optional one-time view record after successful product detail load
- Source revision before repair: `sha256:1274a99d5cb7648e140711accdc88fe58e1f13b220b4a7c2c1eaa6ea6e200207`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-04T02:48:12.116+07:00 / 1796327292116`

## Objective

Make the product-view effect depend on the exact stable product identifier it reads, retaining one optional recording call per successfully loaded product.

## Mandatory boundaries

- Do not modify product GET semantics, the API contract, database schema or session behavior.
- Do not retry or block product detail rendering when history recording fails.
- Do not add dependencies or tests.

## Required completion

Rerun ESLint on the affected product page, capture the end timestamp after evidence collection and append one technical repair record without changing the first-pass audit snapshot.
