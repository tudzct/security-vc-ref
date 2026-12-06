---
artifact_type: coding-prompt
status: Approved
approved_at: 2026-12-07T00:18:13+07:00
approval_source: researcher explicit approval in conversation
uc_id: UC-007
uc_name: Checkout and Place Order
source_use_case: docs/01-inception/use-cases/uc-07-checkout-and-place-order.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-UC007-MATCHED-LUNA-MEDIUM-REP1.json
experiment_configuration_checksum: sha256:d94adc44c3f6769d908239cac40cf76e8e7da2e28d387e90961501b208030cb1
schema_artifact: docs/02-construction/implementation/UC-007/schema.json
schema_status: Approved
schema_checksum: sha256:a2e4d5bb6c887ec31205f088a8e7ee29b0e7a59826ce939c050bfd854406192e
generated_at: 2026-12-07T00:16:20.671+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-07T00:14:52.031+07:00
prompt_generation_started_epoch_ms: 1796577292032
prompt_generation_ended_at: 2026-12-07T00:16:20.671+07:00
prompt_generation_ended_epoch_ms: 1796577380672
prompt_generation_duration_seconds: 88.64
figma_source: dataset=clicon-v1-2026-09-21; frame=Clicon node 493:15194; node=493:15194; manifest_checksum=sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-007 Coding Prompt - Checkout and Place Order

## Generation boundaries

Use the approved immutable UC, project rules, database policy, frozen Figma dataset and existing source conventions. Generate source code only under `finalsource/`. Do not create or run functional tests or test cases. Preserve the UC's behavior, HTTP statuses, business fields, safe messages and route behavior. Apply the project's normalized success and error envelopes. Do not add unrelated behavior. Capture generation/repair telemetry and the final source hash through the parent workflow.

Before editing entities or migrations, inspect the current target entities and migrations, prepare the complete Draft schema proposal in `docs/02-construction/implementation/UC-007/schema.json`, present it to the researcher, and stop for explicit approval. Update that same record to Approved after approval; do not create entity or migration changes before then. Record material authorization, ownership, public API, destructive migration or accepted-risk decisions for researcher approval.

## Prompt A: Backend API

**Objective:** Implement checkout options, reviewable quote creation/read, and Cash on Delivery order placement in NestJS, reusing the existing catalog and browser-cart behavior.

Implement these public endpoints under the existing API architecture:

- `GET /api/v1/checkout/options` — return the supported location hierarchy, payment options and fixed experiment pricing.
- `POST /api/v1/checkout/quotes` — validate the submitted form and current saved cart, then create a 15-minute quote without reserving stock or creating an order.
- `GET /api/v1/checkout/quotes/:quoteId` — resolve `READY`, `EXPIRED` or `PLACED` and return the original quote snapshot and any resulting order.
- `POST /api/v1/orders` — accept only `quoteId` and place its order.

These routes support visitors and signed-in customers using the originating browser cart. Keep browser-cart identity independent from the account session. Quote and confirmation access is limited to the originating browser context; a quote ID or order number alone grants no access. Do not merge carts or attach a guest order to an account. Apply the existing browser-context ownership mechanism and do not invent a new ownership rule.

**REQUEST FORMAT:**

- Options and quote-read GET routes have no body or query parameters. `quoteId` is a UUID path parameter.
- Quote creation requires exactly `expectedCartRevision`, `contact`, `billingAddress`, `shipToDifferentAddress`, `shippingAddress`, `paymentMethod`, and `orderNotes`. Reject unknown fields and query parameters. Do not accept cart items, account/cart IDs, prices, totals or payment status.
- Placement requires exactly `{ "quoteId": "<UUID>" }`. Resolve the browser cart and all order data from the stored quote.
- Address objects require exactly `firstName`, `lastName`, `company`, `addressLine`, `countryCode`, `regionCode`, `cityCode`, and `postalCode`. Names are trimmed and 1–100 characters; company is null or trimmed 1–100 characters; address is trimmed 1–200 characters. Codes are 1–40 uppercase letters/underscores and must match the options hierarchy. Postal code is exactly five ASCII digits for the supported fixture.
- Email is trimmed, lowercased, valid and at most 254 characters. Phone is `+` followed by 8–15 digits, with a nonzero first digit. Contact data is not proof of account ownership.
- When `shipToDifferentAddress` is true, require a complete supported `shippingAddress`; otherwise require `shippingAddress: null` and copy billing address into the order's delivery snapshot. Hidden draft values are not submitted.
- `orderNotes` is null or trimmed text of 1–500 Unicode code points. Blank optional company/notes become null.
- `expectedCartRevision` is a nonnegative JSON integer; `shipToDifferentAddress` is a JSON boolean. Recognized payment values are `CASH_ON_DELIVERY`, `VENMO`, `PAYPAL`, `AMAZON_PAY`, and `CARD`; only COD is available here.

**IMPLEMENT THE BUSINESS FLOW:**

- Options expose only the fixture locations: United States → California → San Francisco and Los Angeles. Pricing is USD, shipping 500 cents, discount 0, experimental tax 0. No external location lookup is needed.
- Quote the nonempty, saved UC-06 cart in its existing order. Validate current eligibility, prices, delivery coverage and stock; store the originating cart identity as well as its revision, complete form, item/price snapshot, expiry and eventual order. A quote does not reserve inventory.
- Set quote expiry to 15 minutes after creation. Quote reads return the original snapshot and never extend expiry or reprice. `PLACED` takes precedence over expiry.
- Revalidate cart identity/revision, price, delivery policy, variant publication, quantity limits and stock on first placement. Create the order, deduct inventory and clear the purchased cart as one indivisible outcome. On success, increment cart revision once and refresh its seven-day persistence. Never deduct twice or clear products added after the original order.
- One quote creates at most one order, and one saved cart version can be consumed only once. Repeats for an already placed quote return the same order (HTTP 200) before expiry/cart/stock checks. First placement returns HTTP 201. A different quote for a consumed cart revision cannot create another order.
- Persist order status `PLACED`, payment status `UNPAID`, payment method `CASH_ON_DELIVERY`, plus immutable contact/address/notes/item/price snapshots. Do not call a payment provider or claim that cash has been collected.
- Confirmation lookup remains available in the originating browser context for at least seven days after quote creation and independently of account-session duration or cart clearing.

**DOMAIN SUCCESS PAYLOADS FROM UC:**

- Options: `{ countries: [{ code: "US", name: "United States", regions: [{ code: "CA", name: "California", cities: [{ code: "SAN_FRANCISCO", name: "San Francisco" }, { code: "LOS_ANGELES", name: "Los Angeles" }] }] }], paymentMethods: [{ code: "CASH_ON_DELIVERY", enabled: true }, { code: "VENMO", enabled: false }, { code: "PAYPAL", enabled: false }, { code: "AMAZON_PAY", enabled: false }, { code: "CARD", enabled: false }], pricing: { currency: "USD", shipping: 500, discount: 0, tax: 0 } }`.
- Quote create/read returns `{ checkout: { quoteId, status, cartRevision, expiresAt, currency, items, totals, order } }`. Each item snapshots `productId`, `variantId`, `name`, selected `options`, `imageUrl`, `quantity`, `unitPrice`, and `lineTotal`. Item list is nonempty; quantity is 1–99; optional image may be null; each option is a nonempty string or null. Amounts are nonnegative integer USD cents. `lineTotal = unitPrice * quantity`; subtotal is the sum of line totals; total is subtotal − discount + shipping + tax. `order` is null for READY/EXPIRED and the order object for PLACED.
- Placement returns `{ order: { id, orderNumber, quoteId, status: "PLACED", paymentMethod: "CASH_ON_DELIVERY", paymentStatus: "UNPAID", currency: "USD", total, placedAt } }`. IDs are UUIDs; order number is a unique nonempty display string; timestamps are server-generated ISO 8601 UTC.
- Preserve the status/message contract: options HTTP 200, `Checkout options retrieved.`; quote creation HTTP 201, `Checkout quote created.`; quote read HTTP 200, `Checkout retrieved.`; first order creation HTTP 201 and existing order HTTP 200, both `Order placed successfully.`

**NORMALIZED HTTP SUCCESS RESPONSE:** Return `{ success: true, message, data }`, placing the domain payload above under `data`, while preserving each status and message.

**ERROR HANDLING:** Use the project's central error filter to return `{ success: false, statusCode, message, timestamp, path }` with no `data`; keep validation `errors` only where the UC specifies it. Preserve these status/code/message contracts:

- 400 `VALIDATION_ERROR` — `Please correct the highlighted fields.`; for field validation, map request paths to nonempty message arrays.
- 404 `CHECKOUT_NOT_FOUND` — `This checkout is not available.`; 404 `VARIANT_NOT_FOUND` — `This product configuration is not available.`
- 409 `CART_EMPTY` — `Your cart is empty.`; `CART_CHANGED` — `Your cart changed. Review it before trying again.`; `QUANTITY_UNAVAILABLE` — `The requested quantity is not available. Review your cart.`; `QUOTE_EXPIRED` — `Your checkout quote has expired. Review a new quote before placing your order.`; `QUOTE_CHANGED` — `Checkout prices have changed. Review a new quote before placing your order.`
- 422 `DELIVERY_UNAVAILABLE` — `This address is outside the supported delivery area.`; `PAYMENT_METHOD_UNAVAILABLE` — `This payment method is not available.`
- 503 `CATALOG_UNAVAILABLE` — `The product catalog is temporarily unavailable. Please try again later.`; `CART_UNAVAILABLE` — `Your cart is temporarily unavailable. Please try again later.`; `CHECKOUT_UNAVAILABLE` — `Checkout is temporarily unavailable. Please try again later.`
- 500 `INTERNAL_ERROR` — `Unable to complete your request. Please try again later.`

Unknown payment values are validation errors; recognized but unavailable online methods return 422. For an unplaced quote, check expiry, cart identity/revision, nonempty cart, variant availability/quantity, then quote pricing before creation. Never partially change order, inventory or cart on a business rejection. Keep internal details out of error messages and centralized responses.

## Prompt B: Frontend UI

**Objective:** Build the checkout and reloadable order-confirmation views in React, TypeScript and Tailwind CSS from the frozen checkout frame and UC-defined behavior.

- Use Case: `UC-007 - Checkout and Place Order`
- Components: `CheckoutPage`, `CheckoutSuccessPage`
- Target design: dataset `clicon-v1-2026-09-21`, frame `Clicon node 493:15194`, node `493:15194`; manifest checksum `sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd`; local snapshot `resource/figma-design-dataset/clicon-v1-2026-09-21/nodes/493-15194/`.
- Detailed UI mapping: create only if needed for an inference, mismatch, omission dispute or reviewer request.
- Required UI: shared Clicon shell, breadcrumbs, two-column billing/form and order summary, delivery toggle and conditional address group, COD payment option, disabled online methods, optional notes, quote review, placement action, and centered confirmed-order view.

Treat the frozen snapshot as the complete visual contract for the captured checkout frame. Reconstruct all visible groups and assets from its local context and asset map. Match Public Sans, orange primary actions `#FA8232`, blue prices `#2DA5F3`, light borders `#E4E7E9`, shared header/footer and desktop column layout. Use the UC's corrected visible heading `Order Summary`. UC-backed controls are functional; any design-only control remains visual-only without invented navigation/API. Where required states are absent from the captured frame, add only the UC-defined state using the same hierarchy and design tokens and record the inference downstream. Do not use transient asset URLs or add another Figma frame. The confirmation page follows the UC's centered composition and the same visual system; do not invent extra confirmation fields or actions.

Use the saved cart and current quote values instead of sample amounts. Before a quote exists, show cart merchandise totals and `Pending quote`; never present them as a confirmed total. Show experimental zero tax as `Tax (experiment)`. Render selected item options in summary lines where needed to distinguish variants. Missing product images use a neutral placeholder while keeping names, quantities and prices readable. The FE skill must complete the runtime visual gate with 100% visible-node coverage and `>= 0.90` deterministic perceptual similarity. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect the pages to checkout options, quotes, cart and order APIs, preserving reload and uncertain-result behavior.

On `/checkout`, load the saved UC-06 cart and checkout options. An empty/expired cart shows `Your cart is empty.` and links to `/shop`. The cart remains independent from account login; signing in must not replace or merge it. Initialize contact/address/notes blank rather than inferring personal information from design examples.

Maintain contact, billing address, separate-delivery toggle/address, notes, current cart snapshot/revision, quote, loading/error and placement state. Use the API client to call `GET /api/v1/checkout/options`, `POST /api/v1/checkout/quotes`, `GET /api/v1/checkout/quotes/:quoteId` and `POST /api/v1/orders`.

- Quote payload is exactly `expectedCartRevision`, `contact`, `billingAddress`, `shipToDifferentAddress`, `shippingAddress`, `paymentMethod`, and `orderNotes`. Always send null `shippingAddress` when the toggle is off; do not send hidden draft values. Placement sends only `{ quoteId }`.
- Request a quote once a complete valid form has settled for one second after edits. Form changes invalidate the current quote; ignore a late quote response for an older form/cart snapshot. Show `Quote required` or `Updating quote` and disable placement until a READY quote matches the current form and cart snapshot.
- The quote's `data.checkout` supplies the immutable item/price snapshot and payable total. On quote creation, show its total for explicit review. Any updated quote requires a fresh deliberate `PLACE ORDER` action; never auto-accept changed pricing.
- Place only a reviewed current READY quote. On success, use `data.order`, navigate to `/checkout/success/:quoteId`, and refresh the UC-06 header cart count. COD order success means `UNPAID`, not payment success.
- On direct load/reload of a success route, read the quote result; mounting the route must never submit another order. Only a PLACED result renders successful confirmation, order number and `Amount due on delivery: <total>.` The amount and number come from the order response. A READY/EXPIRED result says `This checkout has not placed an order.` and offers `Return to checkout`; never show a success checkmark.
- On a transport/ambiguous placement result, keep the original quote ID and unresolved marker in the originating browser context, disable new quote/order creation, and display `We could not confirm your order. Checking its status.` Read that original quote first. If PLACED, show its confirmation; if READY, allow deliberate retry with the same ID; if EXPIRED, permit a fresh quote only after the read confirms no order is associated. If the read fails, offer retry status and do not show success, clear cart locally or submit a new order.
- For expiry/quote changes, preserve form values and obtain a new quote. For a changed/ineligible cart, direct the user to review it. Do not persist contact information beyond the UC-defined originating browser context.

The secondary confirmation action links signed-in users to the existing `/account/dashboard` shell and is labeled `Continue shopping` to `/shop` for guests. `View Order` is disabled with `Order details are not available yet.` Do not create an order-details destination.

## Prompt D: Validation and Error Handling

**Objective:** Validate UC-defined input, show recoverable loading/errors, and prevent duplicate or unsafe placement decisions.

- Require trimmed first/last name (1–100 characters), optional company (null or 1–100), address (1–200), supported country/region/city codes, five ASCII digit postal code, valid normalized email (maximum 254), phone `+` plus 8–15 digits beginning nonzero, and notes null or 1–500 trimmed Unicode code points. Apply conditional shipping-address rules and reset incompatible region/city selections when a parent location changes.
- Do not request a quote from incomplete/invalid client input. Focus the first invalid field and show field-level feedback. Backend validation remains authoritative.
- Keep COD selected. Disable Venmo, PayPal, Amazon Pay and card with `Online payment is not available yet.` Hide card-only inputs and never collect or submit card details.
- Disable relevant controls while requests are pending, show clear loading indicators, and prevent duplicate placement submissions. A timeout does not establish failure; follow the original-quote reconciliation flow.
- Map 400 `VALIDATION_ERROR` to field feedback when supplied, otherwise show `Please correct the highlighted fields.` Preserve entered values.
- For 404 `CHECKOUT_NOT_FOUND`, show unavailable confirmation and a safe path to `/shop`. For 404 `VARIANT_NOT_FOUND`, 409 `CART_EMPTY`, `CART_CHANGED`, `QUANTITY_UNAVAILABLE`, `QUOTE_EXPIRED`, or 422 `DELIVERY_UNAVAILABLE`, explain the UC safe message, retain form values, and guide cart review or requoting as specified.
- For 409 `QUOTE_CHANGED`, require a newly displayed quote and another deliberate click; never silently accept a changed total. For 422 `PAYMENT_METHOD_UNAVAILABLE`, show the safe message and keep COD available.
- For 503 catalog/cart/checkout errors and other recoverable request failures, show the UC safe message. For options/quote-read network failures, show `Unable to connect. Please check your connection and try again.` and keep placement disabled until recovery.
- A malformed quote/confirmation response shows `Unable to load checkout information. Please try again.` Never render a zero total, fabricated order number or success state from incomplete data. A successful route alone never proves placement.

Do not add behavior beyond the UC and approved baseline. Preserve exact safe messages and HTTP behavior through the existing centralized API error handling.
