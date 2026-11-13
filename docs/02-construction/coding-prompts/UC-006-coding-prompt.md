---
artifact_type: coding-prompt
status: Approved
uc_id: UC-006
uc_name: Manage Shopping Cart
source_use_case: docs/01-inception/use-cases/uc-06-manage-shopping-cart.md
experiment_configuration_artifact: docs/05-experiments/configurations/CONFIG-UC006-20261112-001.json
experiment_configuration_checksum: sha256:7a2dfea7daf384e4a9a962302fe06a1e5863d55020871453ffe1700bf7b829d1
database_schema_artifact: docs/02-construction/implementation/UC-006/schema.json
database_schema_status: Approved
generated_at: 2026-11-12T21:36:25.148+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-11-12T21:34:00.986+07:00
prompt_generation_started_epoch_ms: 1794494040986
prompt_generation_ended_at: 2026-11-12T21:36:25.148+07:00
prompt_generation_ended_epoch_ms: 1794494185149
prompt_generation_duration_seconds: 144.163
figma_source: clicon-v1-2026-09-21 / Clicon node 493:14954 / node 493:14954 / manifest sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
approved_at: 2026-11-12T21:37:35.4797010+07:00
approved_by: TungLamLuu
approval_source: researcher confirmation in Codex chat
unresolved_functional_decisions: []
---

# UC-006 Coding Prompt - Manage Shopping Cart

## Generation boundaries

Use the approved immutable Clicon use case, project rules, approved database schema, connected-source provenance, and existing source conventions. Generate source code only under `finalsource/`. Do not create or run functional tests or test cases. Preserve approved behavior, HTTP status, business fields, codes, and safe messages; do not add unrelated behavior. Capture generation/repair telemetry and the final source hash through the parent workflow.

Implement UC-006 incrementally on the existing UC-004/UC-005 catalog and product-detail baseline. Preserve all working catalog, authentication, shared-envelope, header/footer, router, and Docker behavior. Apply schema changes only after `docs/02-construction/implementation/UC-006/schema.json` is Approved. Cart operations are public and browser-scoped, not account-scoped. Do not implement account cart synchronization, inventory reservation, coupons, shipping/tax quotation, checkout, Buy Now, the homepage cart popup, payment, or orders.

## Prompt A: Backend API

**Objective:** Build the browser-scoped cart API, persistence, business logic, validation, concurrency handling, and server-side error handling in NestJS 11, TypeScript, TypeORM/MySQL, class-validator, and Swagger.

Create a `cart` feature module under `finalsource/be/src/modules/cart/`, register it in the existing application, register its approved entities/migration in the established TypeORM configuration, and expose these public endpoints beneath the existing `/api` prefix:

- `GET /api/v1/cart`: no body and no query parameters.
- `POST /api/v1/cart/items`: body `{ variantId: UUID, quantity: integer 1..99, expectedRevision: nonnegative integer }` with every field required and unknown fields rejected.
- `PUT /api/v1/cart`: body `{ expectedRevision: nonnegative integer, items: Array<{ variantId: UUID, quantity: integer 1..99 }> }`; `items` contains 0..50 unique variants already present in the stored cart, cannot add a new variant, and unknown fields are rejected.

Resolve the cart only from the approved opaque browser-cart context. Never accept an account ID or cart ID in body/query and do not couple cart lifetime to authentication. A missing browser context reads as an empty revision-0 cart. Successful mutations keep the cart for seven days from that mutation; reads do not extend expiry. After expiry, reads return a new empty revision-0 cart, while a stale nonzero mutation revision is rejected as `CART_CHANGED`.

Implement `CartService` with explicit response types and transactional persistence. For POST and PUT, acquire the approved row-level lock, reject a mismatched `expectedRevision` before interpreting the requested list, and save the entire business operation atomically. POST merges by `variantId` or appends a new line while preserving first-added order and the 50-distinct-variant limit. PUT replaces quantities/removals for the complete current line set, permits an empty set, cannot introduce a new variant, and preserves surviving first-added order. Advance revision exactly once for every successful POST/PUT, including an accepted unchanged PUT; never advance on GET or failure. Never partially save a rejected request and never silently clamp quantities.

Resolve current catalog product/variant publication, availability, prices, options, and effective UC-005 image. Validate all added/retained lines against current `maxQuantity`. Removed lines need not remain purchasable. Retain the approved last-known identity for a saved line whose product/variant becomes unavailable; return it as `UNAVAILABLE`, disable its catalog link in the frontend, and allow removal. Derive status precedence exactly as: missing/unpublished product or variant → `UNAVAILABLE`; published variant with `maxQuantity = 0` → `OUT_OF_STOCK`; saved quantity above a positive current limit → `QUANTITY_EXCEEDED`; otherwise `AVAILABLE`.

Return HTTP 200 for all three operations with messages `Cart retrieved.`, `Added to cart.`, and `Cart updated.`. The domain payload is:

```json
{
  "cart": {
    "revision": 2,
    "currency": "USD",
    "items": [{
      "variantId": "uuid",
      "productId": "uuid",
      "slug": "product-slug",
      "name": "Product name",
      "options": { "color": null, "size": null, "memory": null, "storage": null },
      "imageUrl": null,
      "quantity": 2,
      "maxQuantity": 5,
      "status": "AVAILABLE",
      "unitPrice": 169900,
      "compareAtPrice": 199900,
      "lineTotal": 339800
    }],
    "itemCount": 2,
    "totals": {
      "subtotal": 339800,
      "discount": 0,
      "shipping": null,
      "tax": null,
      "estimatedTotal": 339800,
      "isFinal": false
    },
    "eligibleForCheckout": true
  }
}
```

All shown keys are required. `itemCount` is the sum of saved quantities, including unavailable lines. For published variants, convert approved DECIMAL prices exactly to nonnegative integer USD cents and require `lineTotal = unitPrice × quantity`; for `UNAVAILABLE`, price fields and `lineTotal` are null. `subtotal` is the line-total sum, or null if any line total is null; it is 0 for an empty cart. `discount` is 0, shipping/tax are null, `estimatedTotal` equals subtotal, and `isFinal` is false. `eligibleForCheckout` is true only for a nonempty cart whose lines are all `AVAILABLE`; it does not imply the checkout feature exists.

Let the existing response interceptor normalize success as `{ success: true, message, data }`. Use the centralized filter for safe errors; preserve the UC business `code` and optional validation `errors` extensions without returning `data`:

- HTTP 400 `VALIDATION_ERROR`: `Please correct the highlighted fields.`
- HTTP 404 `VARIANT_NOT_FOUND`: `This product configuration is not available.`
- HTTP 409 `QUANTITY_UNAVAILABLE`: `The requested quantity is not available. Review your cart.`
- HTTP 409 `CART_LIMIT_REACHED`: `Your cart can contain at most 50 product configurations.`
- HTTP 409 `CART_CHANGED`: `Your cart changed. Review it before trying again.`
- HTTP 503 `CATALOG_UNAVAILABLE`: `The product catalog is temporarily unavailable. Please try again later.`
- HTTP 503 `CART_UNAVAILABLE`: `Your cart is temporarily unavailable. Please try again later.`
- HTTP 500 `INTERNAL_ERROR`: `Unable to complete your request. Please try again later.`

Catalog failure is never an empty cart, missing variant, or zero-price result. Add/update never reserves or decrements inventory. Keep Swagger paths, DTO schemas, response descriptions, status codes, and envelopes aligned with this contract.

## Prompt B: Frontend UI

**Objective:** Build the complete UC-006 cart presentation from the frozen design while reusing the existing React 18, TypeScript, Vite 8, Tailwind CSS 3, React Router 7, Axios, `AppShell`, `CliconHeader`, and `CliconFooter` conventions.

- Use Case: `UC-006 - Manage Shopping Cart`
- Component: `CartPage` at `/cart`, plus the shared header cart link/badge and UC-005 product-detail add-to-cart integration.
- Target frame: `Clicon node 493:14954`, desktop 1920 × 1504.
- Frozen dataset: `clicon-v1-2026-09-21`, node `493:14954`, manifest `sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638`.
- Snapshot directory: `resource/figma-design-dataset/clicon-v1-2026-09-21/nodes/493-14954`.
- Detailed UI mapping: N/A; the immutable UC already records the required visual inferences and corrections.

Treat the frozen dataset as the complete visual contract. Reconstruct every visible header, navigation, breadcrumb, cart-table, card-total, coupon-panel, footer, typography, spacing, border, color, asset, and control group using the existing shared layout where it already covers the same visible nodes. Preserve `Shopping Card` and `Card Totals`, the four table columns, 72px product images, circled remove controls, minus/quantity/plus controls, `RETURN TO SHOP`, `UPDATE CART`, orange checkout action, and blue coupon action. Preserve Public Sans and the source palette, including `#FA8232`, `#2DA5F3`, `#E4E7E9`, and `#191C1F`.

Bind product identity, options, images, quantities, and amounts to API data. Show selected configuration values beneath the product name. Correct the source sample mismatch by always rendering unit price × quantity for line subtotal. Show discount `$0.00`; show `Calculated at checkout` for shipping and tax; label the total `Estimated total`. Replace the source coupon placeholder with `Coupon code`; keep input and `APPLY COUPON` visibly disabled with `Coupon application is not available yet.` Keep `PROCEED TO CHECKOUT` disabled with `Checkout is not available yet.` and do not navigate to an absent route.

Add token-consistent loading, empty, unsaved, unavailable-line, price-change, read-error, mutation-error, and uncertain-outcome states required by the UC; record these as UC supplements, not separately verified Figma frames. Empty cart shows `Your cart is empty.` and `RETURN TO SHOP`. A missing image uses a neutral placeholder. Null amounts render an em dash with an availability explanation, never `$0.00`. Provide product/configuration-specific accessible names for remove and quantity buttons and visible explanations for disabled controls.

The shared header cart icon links directly to `/cart` and its badge always shows persisted `itemCount`, never an unsaved draft count. Product image/title links to `/products/:slug?variant=<variantId>` only for `AVAILABLE`, `OUT_OF_STOCK`, or `QUANTITY_EXCEEDED`; disable the link for `UNAVAILABLE`. Do not implement the homepage cart popup.

Complete the runtime visual gate at the frozen desktop viewport with 100% visible-node structural coverage and deterministic perceptual similarity `>= 0.90`. Do not silently omit design nodes and do not create or run tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect the product-detail page, cart page, shared header, and API client to the normalized UC-006 API while preserving staged editing and persisted state.

Add typed cart API models and `fetchCart`, `addCartItem`, and `replaceCart` functions using the existing `httpClient` (`withCredentials: true`). Validate usable success envelopes and cart shapes before updating UI state. Use a small shared cart state/context compatible with the existing application so the header badge, product-detail add result, and cart page use one persisted snapshot without inventing account synchronization.

On UC-005, enable `ADD TO CART` only for a complete selected `IN_STOCK` variant and quantity within `maxQuantity`. Obtain the current cart and latest revision before enabling/submitting the add; a failed load is not revision 0. POST `{ variantId, quantity, expectedRevision }`, prevent overlapping mutations, and never automatically retry an additive request. On confirmed success, replace the shared persisted snapshot, show `Added to cart.`, update the badge, and offer `View cart` linking to `/cart`. Keep `BUY NOW` separately disabled.

On `/cart`, GET initializes both a server snapshot and a separate local draft keyed by remaining variant IDs and desired quantities. Quantity/remove controls change only the draft. Mark dirty whenever it differs from the snapshot; show `Unsaved cart changes.` and explain that navigation/reload discards it. For an all-removed draft, keep `UPDATE CART` enabled with `Save changes to empty your cart.` While dirty, render provisional line/subtotal values from loaded unit prices and label the summary `Unsaved changes`; do not alter the header badge.

For `AVAILABLE`, minus stops at 1 and plus at `maxQuantity`. For `QUANTITY_EXCEEDED`, allow decrement toward the current limit and keep increment disabled. `OUT_OF_STOCK` and `UNAVAILABLE` quantities are not editable, but their lines remain removable. Enable `UPDATE CART` only for a changed, client-valid draft while no request is active. PUT the complete desired list with the snapshot revision. On confirmed success, replace snapshot and draft with the returned cart, clear dirty state, update the badge, and show `Cart updated.`; do not retain locally guessed totals.

`RETURN TO SHOP` navigates to `/shop`; product navigation uses `/products/:slug?variant=<variantId>`. Either navigation discards unsaved edits as disclosed. Ignore older responses after navigation or a newer load. Checkout remains disabled while loading, dirty, errored, ineligible, or not integrated.

Compare each usable GET/mutation result with the previously displayed known prices; when a known price changes, render the new values and show `Some prices have changed. Review your cart.` Cart totals are estimates only.

## Prompt D: Validation and Error Handling

**Objective:** Complete strict request validation, loading/disabled states, conflict recovery, field feedback, and uncertain-mutation recovery without inventing behavior.

Server DTOs must reject unknown body/query fields, malformed UUIDs, numeric strings, fractions, nulls, zero/negative quantities, revisions outside nonnegative safe integer behavior, more than 50 PUT lines, duplicate variant IDs, and PUT additions. Return `VALIDATION_ERROR` with field-path messages where applicable. Business validation remains server-authoritative for catalog publication, availability, `maxQuantity`, cart limit, revision, and atomicity.

Disable mutation controls during a request and prevent duplicate submissions. A failed GET is an error state with a manual retry action, never an empty cart. A read without a network response shows `Unable to connect. Please check your connection and try again.` General cart/add errors appear next to the relevant action; field validation appears next to the affected quantity or request field when available.

For `QUANTITY_UNAVAILABLE`, `CART_LIMIT_REACHED`, or `VARIANT_NOT_FOUND`, show the exact safe message, reload the stored cart, discard the rejected stale draft as required by the UC, and require a deliberate corrected action. For `CART_CHANGED`, reload, replace snapshot/draft, and show `Your cart changed. Review it before trying again.` Never replay the failed add or overwrite the newer cart.

For an explicit service response, preserve the editable draft when the UC permits correction and offer manual reload. If POST/PUT receives no usable response or a malformed response, show `We could not confirm the cart change. Reload your cart before trying again.`, disable all further mutations, and require a successful GET reconciliation before another mutation. Do not automatically resend. After reconciliation, replace snapshot/draft with the stored cart and let the application user decide the next action.

Do not announce success until a usable normalized response confirms persistence. Do not create or run functional tests or test cases.
