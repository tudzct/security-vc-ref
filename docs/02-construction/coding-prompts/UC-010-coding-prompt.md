---
artifact_type: coding-prompt
status: Approved
uc_id: UC-010
uc_name: Compare Products
source_use_case: docs/01-inception/use-cases/uc-10-compare-products.md
experiment_configuration_artifact: docs/05-experiments/configurations/CONFIG-UC010-20261114-001.json
experiment_configuration_checksum: sha256:e4e388ec7d3be302be505d166b3418261d535075843aea779bffbc81ab484455
schema_artifact: docs/02-construction/implementation/UC-010/schema.json
generated_at: 2026-11-14T13:31:38.125+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-11-14T13:31:38.125+07:00
prompt_generation_started_epoch_ms: 1794637898125
prompt_generation_ended_at: 2026-11-14T13:33:44.064+07:00
prompt_generation_ended_epoch_ms: 1794638024065
prompt_generation_duration_seconds: 125.94
figma_source: clicon-v1-2026-09-21 / Clicon node 493:14714 / node 493:14714 / sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
unresolved_functional_decisions: none
approved_at: 2026-11-14T13:34:39.4819765+07:00
approved_by: TungLamLuu
approval_source: researcher confirmation in chat
---

# UC-010 Coding Prompt - Compare Products

## Generation boundaries

Use the approved immutable Clicon use case, project rules, the researcher-approved `docs/02-construction/implementation/UC-010/schema.json`, connected-source provenance and existing source conventions. Generate source code only under `finalsource/`. Do not create or run functional tests or test cases. Preserve UC-010 behavior, HTTP statuses, business fields and exact safe messages; do not add unrelated comparison features. Use the shared success interceptor and centralized error filter, capture generation/repair telemetry through the parent workflow, and freeze the final source hash after the bounded repair loop.

Keep comparison membership independent from account sessions, carts, wishlists and orders. Reuse the existing browser-context, catalog, cart and wishlist conventions without duplicating their business logic. Preserve integer USD-cent API values even though catalog persistence uses fixed-precision decimal amounts.

## Prompt A: Backend API

**Objective:** Build the public browser-scoped comparison API, persistence, catalog projection, validation, concurrency behavior and centralized error handling for UC-010.

Create these endpoints in a NestJS `comparison` feature module mounted beneath the existing global `/api` prefix:

- `GET /api/v1/comparison`
- `PUT /api/v1/comparison/items/:variantId`
- `DELETE /api/v1/comparison/items/:variantId`

All three endpoints are public and use the current browser context. Follow the existing cart/wishlist cookie pattern with a comparison-specific opaque browser cookie; never accept account ID, list ID, client price, stock status or comparison attributes from the request. Comparison endpoints accept no body and no query parameters. PUT and DELETE require a UUID `variantId` path parameter. Reject supplied bodies/query parameters through the established validation path with HTTP 400 `VALIDATION_ERROR` and `Please correct the highlighted fields.`

Implement orchestration and transaction boundaries in `ComparisonService`; keep controller methods thin. Persist ordered, unique exact-variant membership, seven-day expiry and last-known product identity/options/image according to the approved schema. Extend expiry after every successful PUT or DELETE, including duplicate additions and absent removals; GET must not extend it. Missing or expired browser identity returns an empty comparison. Sign-in/out and cart/wishlist activity must not replace or clear comparison membership.

For PUT, validate a new entry against a published product and published variant, allow published out-of-stock variants, enforce at most three distinct variants, and preserve first-added order. Duplicate PUT succeeds without duplication or reordering even when full and even if that saved variant later became unavailable. Under competing additions, lock the comparison membership within one transaction so the three-item limit and unrelated entries are preserved. For DELETE, remove only the requested variant, preserve remaining relative order, succeed when absent without catalog access, and extend expiry. Concurrent operations on one variant resolve to the last successfully processed desired state.

For GET, load saved entries oldest first and project current catalog values. Published variants return current integer-cent price, availability, product rating summary, brand, selected size and optional seller/model/weight values. Missing or unpublished saved entries remain as `UNAVAILABLE` with retained variant/product identity, slug, name, options and image, while `price`, `ratingAverage`, `reviewCount`, `sellerName`, `brandName`, `model`, `size` and `weight` are null. Optional current attributes remain null rather than being inferred. A catalog dependency failure returns a service error; do not turn it into an empty comparison or universal unavailable state.

**Successful domain payloads and messages:**

- GET HTTP 200, message `Comparison retrieved.`, data `{ comparison: { itemCount, items } }` where `itemCount` equals `items.length` from 0 through 3. Every item has required keys `variantId`, `productId`, `slug`, `name`, `options`, `imageUrl`, `currency`, `price`, `status`, `ratingAverage`, `reviewCount`, `sellerName`, `brandName`, `model`, `size`, and `weight`. `currency` is `USD`; `status` is `IN_STOCK`, `OUT_OF_STOCK`, or `UNAVAILABLE`; options contain required `color`, `size`, `memory`, and `storage` keys with nonempty string or null values.
- PUT HTTP 200, message `Added to comparison.`, data `{ variantId, included: true, itemCount }`.
- DELETE HTTP 200, message `Removed from comparison.`, data `{ variantId, included: false, itemCount }`.

Return successful payloads only through `{ success: true, message, data }`. Throw typed domain/Nest errors and let the centralized filter create `{ success: false, statusCode, code, message, timestamp, path }` (with optional `errors` only for validation):

- 400 `VALIDATION_ERROR`: `Please correct the highlighted fields.`
- 404 `VARIANT_NOT_FOUND`: `This product configuration is not available.`
- 409 `COMPARISON_LIMIT_REACHED`: `You can compare at most 3 product configurations. Remove one before adding another.`
- 503 `CATALOG_UNAVAILABLE`: `The product catalog is temporarily unavailable. Please try again later.`
- 503 `COMPARISON_UNAVAILABLE`: `Product comparison is temporarily unavailable. Please try again later.`
- 500 `INTERNAL_ERROR`: `Unable to complete your request. Please try again later.`

Keep Swagger paths, parameter validation, response DTOs and status codes aligned with this contract. Register the approved entities and migration with TypeORM while leaving `synchronize: false` unchanged.

## Prompt B: Frontend UI

**Objective:** Build the complete UC-010 comparison experience from the frozen Figma snapshot and integrate it into the existing Clicon shell.

- Use Case: `UC-010 - Compare Products`
- Primary component: `ComparePage` at `/compare`
- Related control: selected-variant comparison action on `ProductDetailPage`
- Technologies: React 18, TypeScript, Vite 8, Tailwind CSS 3 and React Router 7 using the versions already pinned by the project
- Frozen design: dataset `clicon-v1-2026-09-21`, frame `Clicon node 493:14714`, node `493:14714`, manifest checksum `sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638`
- Local snapshot: `resource/figma-design-dataset/clicon-v1-2026-09-21/nodes/493-14714`
- Detailed UI mapping: N/A; the UC records the required supplements and source discrepancies

Treat the frozen dataset as the complete visual contract. Reconstruct the visible Clicon header, active Compare navigation, breadcrumb, bordered comparison grid, footer, typography, spacing, icons and product imagery using the retained local assets. The desktop frame is 1920×1804 with a centered 1320px content region. Preserve Public Sans, alternating `#F2F4F5` rows, orange actions `#FA8232`, blue prices `#2DA5F3`, green/red stock labels, and the source label `ADD TO CARD`.

Render a semantic matrix with one row-label column plus one actual column per saved configuration, never placeholder/duplicated products. Keep row order: Customer feedback, Price, Sold by, Brand, Model, Stock status, Size, Weight. Each product column includes an accessible remove control, product image, name, selected option values beneath the name, add-to-cart action, exact-variant wishlist heart and the aligned attribute cells. Use row and column headers so wrapped values stay associated with the right variant. Product details link to `/products/:slug?variant=<variantId>` only when available.

Use an em dash for unknown/not-applicable attributes. Distinguish `No reviews yet.` from unavailable rating data. Keep wishlist available for published out-of-stock variants while disabling cart. For `UNAVAILABLE`, disable product navigation, cart and wishlist controls in this table but keep comparison removal available; existing wishlist membership remains manageable through `/wishlist`. Use a neutral placeholder on image failure without losing identity or allowed actions.

Add UC-required states that are absent from the captured frame using the same hierarchy and tokens: loading; service/shape errors with retry; empty `No products to compare.` plus `Browse products` to `/shop`; one-item `Add another product to compare.`; saved-heart state; mutation feedback; uncertain-mutation reconciliation locks; and `saved change, refresh failed` feedback. Preserve a readable responsive matrix through horizontal overflow/adaptation, but do not claim an unobserved mobile design. Do not add sort, bulk clear, differences-only filtering, a product-picker modal, ranking, recommendation or a comparison count badge.

Update shared Compare navigation to link to `/compare` and show its active state. On product detail, enable `Add to Compare` only for the explicitly selected variant, show `Remove from Compare` when already included, and route cards without an explicit variant to product detail rather than selecting silently.

The frontend implementation must complete the runtime visual gate with 100% visible-node structural coverage and at least `0.90` deterministic perceptual similarity to the frozen frame. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect comparison UI and product-detail membership controls to the normalized API while reusing the existing cart and wishlist clients/contexts.

Create typed comparison API functions and state management consistent with the existing `api/cart.ts`, `api/wishlist.ts`, `CartContext` and `WishlistContext` patterns. Load `GET /v1/comparison` on `/compare` entry and when product detail needs selected-variant membership. Ignore obsolete load responses. Refresh when the page is reopened; do not poll or add automatic cross-tab synchronization.

For comparison PUT/DELETE, capture the clicked `variantId`, serialize mutations in the current view, disable comparison mutation controls while membership is unknown or reconciliation is required, and update membership only after a valid confirmed response. Then refresh the complete comparison. If the mutation is confirmed but refresh fails, retain the confirmed membership, state that the change was saved but refresh failed, keep previously confirmed data visibly stale, and offer refresh. Duplicate PUT and absent DELETE remain normal successful results.

For a mutation with no usable response, show `Unable to connect. Please check your connection and try again.`, reconcile with `GET /v1/comparison`, and do not permit another comparison mutation until reconciliation succeeds. If reconciliation fails, keep affected controls disabled and provide Retry. Never announce success from a locally removed column or toggled membership alone.

For each comparison item, load wishlist membership independently before enabling hearts. Reuse exact-variant wishlist PUT/DELETE behavior and refresh/reconciliation; wishlist failure must not prevent viewing comparison data, removing a comparison column or using an otherwise valid cart action. A delayed response must not update another newly selected variant's indicator.

For cart addition, require `IN_STOCK`, read/refresh the current cart to obtain the latest revision, then reuse the existing cart action with `{ variantId, quantity: 1, expectedRevision }`. Consume the returned cart and updated count, show the endpoint's success/error outcome, and offer `/cart` after success. Never automatically retry an additive cart mutation, substitute a variant or reduce quantity. Cart and wishlist actions must not remove or reorder comparison columns.

Consume success domain payloads from `response.data.data` (or the existing typed-client equivalent). Validate response shape before accepting it. A malformed comparison response displays `Unable to load product comparison. Please try again.` while retaining previously confirmed data as stale. Preserve comparison, cart and wishlist item-count meanings separately.

## Prompt D: Validation and Error Handling

**Objective:** Complete server-authoritative validation, client loading/retry behavior and resource-specific failure recovery.

Validate `variantId` as UUID and reject every comparison body/query input. The backend remains authoritative for publication eligibility, exact membership, uniqueness, order, expiry, concurrency and the three-entry limit. Do not automatically evict an item, infer a variant, fabricate attributes, normalize unlike measurements or claim that current prices/availability are reserved.

Map comparison API errors by status/code and display their exact safe messages near the originating control or page-level load state. On `COMPARISON_LIMIT_REACHED`, retain all current selections and require deliberate removal. On `VARIANT_NOT_FOUND`, retain existing table state. Treat `CATALOG_UNAVAILABLE` and `COMPARISON_UNAVAILABLE` as retryable service failures, not empty data. Surface validation field errors only where supplied by the shared envelope.

While loading, keep the existing confirmed matrix visible when available, mark it busy/stale as appropriate and prevent duplicate submissions. Disable only the resource controls affected by a mutation or unknown membership; a wishlist failure must not globally disable comparison/cart behavior. Reconcile uncertain comparison, wishlist and cart mutations with the matching GET resource. If reconciliation fails, keep only the affected resource controls locked with a retry action.

Preserve cart errors/recovery from UC-06 and wishlist errors/recovery from UC-09. Do not create new cross-resource success assumptions. Do not create or run functional tests or test cases.
