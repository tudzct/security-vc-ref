---
artifact_type: coding-prompt
status: Approved
uc_id: UC-016
uc_name: View Order Details
source_use_case: docs/01-inception/use-cases/uc-16-view-order-details.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-UC016-LUNA-MEDIUM-MATCHED-REP1.json
experiment_configuration_checksum: sha256:428cd13aa345f810034a88b58597ad6d23a1975c9799ba586501d59947d42302
schema_artifact: docs/02-construction/implementation/UC-016/schema.json
generated_at: 2026-12-08T13:34:44+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-08T13:33:56.088+07:00
prompt_generation_started_epoch_ms: 1796711636088
prompt_generation_ended_at: 2026-12-08T13:34:44.448+07:00
prompt_generation_ended_epoch_ms: 1796711684449
prompt_generation_duration_seconds: 48.361
figma_source: clicon-v1-2026-09-21 / node 478:12692 / manifest sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-016 Coding Prompt - View Order Details

## Generation boundaries

Use the approved immutable Clicon use case, project rules, the approved schema record, connected-source provenance and existing source conventions. Generate source code only under `finalsource/`. Do not create or run functional tests or test cases. Preserve approved behavior, HTTP status, business fields and safe messages; do not add unrelated behavior. Capture generation/repair telemetry and the final source hash through the parent workflow.

## Prompt A: Backend API

**Objective:** Implement two read-only receipt endpoints with a shared projection and route-specific access rules.

- `GET /api/v1/account/orders/:orderId` requires an active verified session and exact `orders.account_id` ownership. Use the existing authentication service. An absent/ineligible account session returns HTTP 401 `UNAUTHENTICATED`; an unknown order or wrong owner returns the same HTTP 404 `ORDER_NOT_FOUND` response.
- `GET /api/v1/checkout/orders/:orderId` requires the original checkout browser context and the UC-07 confirmation availability window (at least seven days). Knowing the order ID alone is insufficient. Do not broaden the public tracking lookup or use this endpoint as a fallback for a rejected account request.
- `orderId` is a UUID path parameter. Both routes reject malformed IDs, request bodies, and unknown/repeated query parameters with HTTP 400 `VALIDATION_ERROR`.
- Return the same receipt projection from both routes: `data.order` includes `id`, `orderNumber`, `orderStatus`, `paymentMethod`, `paymentStatus`, `placedAt`, `currency`, summed `itemCount`, ordered `items`, saved `totals`, `billingAddress`, `shippingAddress`, original checkout `contact`, nullable `orderNotes`, and coherent `tracking` with ordered events. Each item includes product/variant IDs, saved name, nullable saved `categoryName` and `imageUrl`, saved options, quantity, unit price and line total.
- Use the existing order, quote, item and fulfillment snapshots. Read persisted subtotal/discount/shipping/tax from the saved quote associated with the order; return the saved order total. Use only saved item/address/contact values. Do not fetch current catalog or address-book data to reconstruct a receipt. The approved schema proposal defines nullable category-name snapshots for quotes and newly placed orders; legacy missing values remain null.
- Read the order and its fulfillment/events coherently. Validate required snapshots, fulfillment chronology/status and integer-cent arithmetic; inconsistent required data returns HTTP 503 `ORDER_DETAILS_UNAVAILABLE`. Missing optional category/image labels remain null. Reading must not mutate order, inventory, cart, session lifetime, payment or review state.
- HTTP success is 200 with the project envelope `{ success: true, message: "Order details retrieved.", data: { order: ... } }`. Keep every UC-defined business field and safe message. The central filter emits errors as `{ success: false, statusCode, message, timestamp, path }`; preserve UC HTTP statuses and messages: 400 `Please correct the highlighted fields.`, 401 `You must sign in to continue.`, 404 `This order is not available.`, 503 `Order details are temporarily unavailable. Please try again later.`, and generic 500 `Unable to complete your request. Please try again later.` Do not bypass the interceptor/filter.
- Follow existing NestJS architecture and add only the entities, DTOs, services, controllers, module wiring and migration required by this use case and the approved `schema.json`. Keep TypeORM `synchronize` disabled. Do not add order mutation, payment handling, automatic ownership claims or catalog-based receipt reconstruction.

## Prompt B: Frontend UI

**Objective:** Build the order-detail view for account and original-checkout routes from the frozen desktop design and UC behavior.

- Use case: UC-016, View Order Details.
- Routes: `/account/orders/:orderId` and `/orders/:orderId`.
- Component: `OrderDetailsPage` with shared receipt content and route-aware shell/back behavior.
- Technologies: React 18, TypeScript, Vite, Tailwind CSS, React Router 7.
- Frozen design: Clicon node `478:12692`, dataset `clicon-v1-2026-09-21`, manifest checksum `sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd`. Resolve assets only from that local snapshot. It covers the account desktop layout; no responsive design is claimed by the snapshot.
- Reconstruct the visible sidebar, back arrow, order summary, four fulfillment milestones, activity list, Products/Price/Quantity/Sub-Total table, and address/notes columns. Preserve the Public Sans typography, orange progress, blue amount and light borders. Show the summary's summed quantity separately from the table's distinct line count. Add the UC-required compact subtotal/discount/shipping/tax breakdown from saved totals without recalculating fees.
- Render item names/options as receipt text rather than live catalog links; use a placeholder for missing images and omit missing category labels. Show saved billing/shipping addresses and the one saved order contact in both address sections, labeled “Order contact.” Render null notes as “No order notes.”
- Account detail uses the account shell and returns to `/account/orders` (preserve a valid prior page in local navigation state when available). Guest detail uses the public shell without implying an authenticated account sidebar and returns to `/shop`.
- Include loading, not-found, unavailable-data and retry states. Do not show previous-order content during route changes. UC-17 owns “Leave a Rating”: keep it disabled with an explanation when only UC-016 is present; in the combined baseline, load UC-17 eligibility independently so it cannot block receipt viewing.
- Connect UC-015 “View Details” and UC-007 “View Order” only to their implemented detail routes. Keep Figma-only controls visual-only; do not invent navigation or APIs.

## Prompt C: Frontend Logic and API Integration

**Objective:** Load the correct receipt for a direct navigation or route transition and render only the normalized API contract.

- Use the existing Axios API client and typed response patterns. Call `GET /v1/account/orders/:orderId` for `/account/orders/:orderId`; call `GET /v1/checkout/orders/:orderId` for `/orders/:orderId`, with browser credentials for the original checkout context.
- On order ID or route-context changes, clear prior receipt state, abort or ignore obsolete requests, and show loading. Never call the other endpoint as a fallback.
- Consume `response.data.data.order` from the normalized success envelope, after validating the required fields and saved totals/line arithmetic.
- Account HTTP 401 clears private detail state and redirects to `/sign-in`. HTTP 404 displays only “This order is not available.” with the correct safe return link. HTTP 503 supports retry for the current order. Do not expose owner/contact details from inaccessible orders.
- Preserve the original checkout contact and saved snapshot data. Review eligibility may be loaded through UC-017 independently and must not block the receipt.

## Prompt D: Validation and Error Handling

**Objective:** Validate the path and receipt response, prevent stale content, and provide the exact recovery behavior.

- Reject a malformed UUID client-side without calling the API. Backend validation remains authoritative; request bodies and query parameters are not used.
- While loading, disable duplicate retry actions and expose an accessible status. Clear prior order content before every new request.
- For 404, show `This order is not available.` and the applicable return link; for 503, show `Order details are temporarily unavailable. Please try again later.` and retry the current order. For network failure show `Unable to connect. Please check your connection and try again.` For malformed response data show `Unable to load order details. Please try again.`
- Validate UUIDs, required snapshots, optional string-or-null fields, integer USD cents, `lineTotal = quantity × unitPrice`, `subtotal = sum(lineTotal)`, `total = subtotal − discount + shipping + tax`, `itemCount = sum(quantity)`, ordered items/events and fulfillment consistency. Never fabricate missing addresses/totals or replace saved values with current catalog/profile data.
- Reading a receipt must not create or mutate an order, recharge payment, deduct inventory, extend a session or submit a review.
