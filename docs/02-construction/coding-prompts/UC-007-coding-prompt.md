---
artifact_type: coding-prompt
status: Approved
uc_id: UC-007
uc_name: Checkout and Place Order
source_use_case: docs/01-inception/use-cases/uc-07-checkout-and-place-order.md
experiment_configuration_artifact: docs/05-experiments/configurations/CONFIG-UC007-20261113-007.json
experiment_configuration_checksum: sha256:a9a7f0740b1293533052b1f3d2f8aaca4b5fda6b89ee0904ce6b671b6570ed39
schema_artifact: docs/02-construction/implementation/UC-007/schema.json
schema_status: Approved
generated_at: 2026-11-13T17:04:10.958+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-11-13T17:04:10.958+07:00
prompt_generation_started_epoch_ms: 1794564250958
prompt_generation_ended_at: 2026-11-13T17:05:56.447+07:00
prompt_generation_ended_epoch_ms: 1794564356447
prompt_generation_duration_seconds: 105.489
figma_source: clicon-v1-2026-09-21; nodes 493:15194 (14_Check-out) and 510:16556 (15_Check-out_Success); manifest sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638
google_sheets_source: not-applicable-to-functional-generation
generation_output_root: finalsource/
functional_tests_allowed: false
unresolved_functional_decisions: none
---

# UC-007 Coding Prompt - Checkout and Place Order

## Generation boundaries

Implement only UC-007 against the existing UC-01 through UC-06 baseline under `finalsource/`. Preserve unrelated source and existing conventions. Generate source only; do not create or run functional tests or test cases. Do not replace package/config/bootstrap files or add dependencies when the installed stack suffices.

The immutable UC is the functional authority. Keep its HTTP statuses, business fields, exact safe messages, browser-cart ownership, quote lifetime, monetary semantics, idempotency, concurrency, and transaction behavior. Successful domain payloads remain inside `{ success: true, message, data }`. Let the existing response interceptor and centralized exception filter produce errors with `{ success: false, statusCode, code, message, timestamp, path }`, plus `errors` only for field-level `VALIDATION_ERROR`; do not handcraft or bypass the shared envelopes.

Use the approved database contract in `docs/02-construction/implementation/UC-007/schema.json`. Do not change entities or migrations while that artifact remains Draft. Once approved, implement exactly that contract with `synchronize: false` and a reviewable TypeORM migration.

Use the frozen Figma dataset `resource/figma-design-dataset/clicon-v1-2026-09-21/manifest.json`, primary node `493:15194`, additional node `510:16556`, and both local snapshot directories. Reconstruct every visible node/group from both frames, using their local assets. UC-backed controls are functional; Figma-only controls remain visual-only unless an existing route already owns their behavior. Record any smallest necessary visual inference downstream rather than omitting a UC-required state.

## Prompt A: Backend API

**Objective:** Add the public checkout and Cash on Delivery order-placement backend to the existing NestJS 11, TypeScript, TypeORM/MySQL application.

Create a `CheckoutModule` under the existing feature-module architecture and register it in `AppModule`. Reuse the current catalog, browser-cart cookie (`clicon_cart`), cart/catalog entities, normalized interceptor/filter, DTO validation, Swagger style, MySQL connection, and transaction conventions. The API is public and owned by the originating browser-cart context; it does not require or infer an account login and must not merge carts when a user signs in.

### Endpoints

1. `GET /api/v1/checkout/options`
   - Reject unknown query parameters through an empty whitelist DTO.
   - Return HTTP 200, message `Checkout options retrieved.`, and the complete experiment fixture:
     - Country `US` / United States.
     - Region `CA` / California.
     - Cities `SAN_FRANCISCO` / San Francisco and `LOS_ANGELES` / Los Angeles.
     - Payment methods `CASH_ON_DELIVERY` enabled; `VENMO`, `PAYPAL`, `AMAZON_PAY`, and `CARD` disabled.
     - Pricing in integer USD cents: shipping 500, discount 0, tax 0.

2. `POST /api/v1/checkout/quotes`
   - Return HTTP 201 and message `Checkout quote created.`.
   - Accept exactly these required top-level keys and reject unknown keys:

```json
{
  "expectedCartRevision": 2,
  "contact": {"email": "customer@example.com", "phone": "+14155550123"},
  "billingAddress": {
    "firstName": "Alex",
    "lastName": "Nguyen",
    "company": null,
    "addressLine": "123 Example Street",
    "countryCode": "US",
    "regionCode": "CA",
    "cityCode": "SAN_FRANCISCO",
    "postalCode": "94105"
  },
  "shipToDifferentAddress": false,
  "shippingAddress": null,
  "paymentMethod": "CASH_ON_DELIVERY",
  "orderNotes": null
}
```

   - Resolve the concrete browser cart on the server. Do not accept cart/account IDs, items, prices, totals, payment status, or browser ownership fields from the request.
   - Require a saved, nonempty cart at the exact nonnegative integer `expectedCartRevision`; every item must still be published, available, within its quantity limit, and backed by current catalog data.
   - Normalize email by trimming/lowercasing. Phone is `+` followed by 8-15 digits with a nonzero first digit.
   - Address objects have exactly eight keys. First/last name are trimmed 1-100 Unicode code points; company is null or trimmed 1-100; address line is trimmed 1-200; country/region/city codes are 1-40 uppercase letters/underscores and must match the fixture hierarchy; postal code is exactly five ASCII digits.
   - `shippingAddress` is complete when `shipToDifferentAddress` is true and null otherwise. Store the effective delivery snapshot by copying billing when false.
   - `orderNotes` is null or trimmed 1-500 Unicode code points. Blank optional company/notes become null.
   - Recognize all five payment enum strings. Unknown strings are HTTP 400 `VALIDATION_ERROR`; recognized non-COD methods are HTTP 422 `PAYMENT_METHOD_UNAVAILABLE`.
   - Quote current variant prices and current cart quantities. Store the complete normalized form, item snapshots, price snapshots, concrete cart identity/revision, browser-owner digest, creation time, expiry exactly 15 minutes later, and retention boundary at least seven days after creation. Quoting creates no order, stock reservation, payment, or cart mutation.

3. `GET /api/v1/checkout/quotes/:quoteId`
   - `quoteId` is a UUID and there are no query parameters.
   - Resolve ownership from the originating browser context; an unknown or other-browser quote returns HTTP 404 `CHECKOUT_NOT_FOUND` / `This checkout is not available.`.
   - Return HTTP 200 and message `Checkout retrieved.` with status `READY`, `EXPIRED`, or `PLACED`. A saved order makes the result `PLACED` even after the original expiry. Reads never reprice or extend validity.
   - For `READY` or `EXPIRED`, `order` is null. For `PLACED`, include the persisted order confirmation.

4. `POST /api/v1/orders`
   - Accept exactly `{ "quoteId": "<uuid>" }`; reject unknown fields.
   - Lock the accessible quote and resolve any existing order first. A repeat for an already placed quote returns HTTP 200 with the same successful payload/message, without another deduction or cart clear, even after expiry or cart mutation.
   - For the first placement, within one MySQL transaction lock the original cart and its items plus every affected variant. Verify the quote is not expired; the concrete cart identity and revision are unchanged; the cart remains nonempty; variants remain published; quantities remain valid; current prices and the delivery-pricing policy still equal the reviewed quote; and stock is sufficient for the entire order.
   - Create exactly one order and immutable order-item/contact/address/price snapshots; deduct every variant quantity; set exhausted variants out of stock; clear only the consumed original cart items; increment that cart revision once; refresh its seven-day expiry; and mark the quote placed. Commit all outcomes together or none.
   - A first success returns HTTP 201; an existing result returns HTTP 200. Both use message `Order placed successfully.` and the same domain payload.
   - Products added after a completed placement must never be cleared by a retry.

### Successful domain contracts

Quote creation/read returns:

```json
{
  "checkout": {
    "quoteId": "12dd9374-7eac-4d29-99bc-ad42cff8b791",
    "status": "READY",
    "cartRevision": 2,
    "expiresAt": "2026-09-18T10:15:00.000Z",
    "currency": "USD",
    "items": [{
      "productId": "c168f6e8-a7e4-4efc-b278-2f96da050e8f",
      "variantId": "5c69ff67-1c39-41e3-982f-51ec2016da71",
      "name": "Apple MacBook Pro 14-inch",
      "options": {"color": "Space Gray", "size": "14-inch", "memory": "16GB", "storage": "512GB SSD"},
      "imageUrl": "/images/products/macbook-pro-14-front.png",
      "quantity": 2,
      "unitPrice": 169900,
      "lineTotal": 339800
    }],
    "totals": {"subtotal": 339800, "discount": 0, "shipping": 500, "tax": 0, "total": 340300},
    "order": null
  }
}
```

`items` is nonempty and ordered. `imageUrl` and each option may be null. Amounts are nonnegative integer USD cents; `lineTotal = unitPrice × quantity`; `subtotal = Σ lineTotal`; `total = subtotal - discount + shipping + tax`.

Placement and a PLACED quote read return the same order shape:

```json
{
  "order": {
    "id": "b5cf395b-fc08-4c2d-9132-bb01924ba70b",
    "orderNumber": "CL-00001234",
    "quoteId": "12dd9374-7eac-4d29-99bc-ad42cff8b791",
    "status": "PLACED",
    "paymentMethod": "CASH_ON_DELIVERY",
    "paymentStatus": "UNPAID",
    "currency": "USD",
    "total": 340300,
    "placedAt": "2026-09-18T10:03:00.000Z"
  }
}
```

Generate UUIDs and UTC ISO-8601 timestamps on the server. `orderNumber` is unique and nonempty; the example format is illustrative, not a required sequence. Never report payment success.

### Exact business errors

Use these HTTP/code/message contracts, preserving optional field-path arrays only for validation errors:

| HTTP | Code | Exact message |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | `Please correct the highlighted fields.` |
| 404 | `CHECKOUT_NOT_FOUND` | `This checkout is not available.` |
| 404 | `VARIANT_NOT_FOUND` | `This product configuration is not available.` |
| 409 | `CART_EMPTY` | `Your cart is empty.` |
| 409 | `CART_CHANGED` | `Your cart changed. Review it before trying again.` |
| 409 | `QUANTITY_UNAVAILABLE` | `The requested quantity is not available. Review your cart.` |
| 409 | `QUOTE_EXPIRED` | `Your checkout quote has expired. Review a new quote before placing your order.` |
| 409 | `QUOTE_CHANGED` | `Checkout prices have changed. Review a new quote before placing your order.` |
| 422 | `DELIVERY_UNAVAILABLE` | `This address is outside the supported delivery area.` |
| 422 | `PAYMENT_METHOD_UNAVAILABLE` | `This payment method is not available.` |
| 503 | `CATALOG_UNAVAILABLE` | `The product catalog is temporarily unavailable. Please try again later.` |
| 503 | `CART_UNAVAILABLE` | `Your cart is temporarily unavailable. Please try again later.` |
| 503 | `CHECKOUT_UNAVAILABLE` | `Checkout is temporarily unavailable. Please try again later.` |
| 500 | `INTERNAL_ERROR` | `Unable to complete your request. Please try again later.` |

Map persistence/catalog/cart failures to the narrow applicable safe error without leaking internal details. Explicit rejection must not partially alter the order, inventory, quote, or cart.

## Prompt B: Frontend UI

**Objective:** Build `CheckoutPage` at `/checkout` and `CheckoutSuccessPage` at `/checkout/success/:quoteId` in the existing React 18, TypeScript, Vite 8, Tailwind CSS 3, React Router 7 application.

- Use the complete frozen frames at nodes `493:15194` (`14_Check-out`) and `510:16556` (`15_Check-out_Success`), including shared header/footer/breadcrumb structures, local images/SVGs, hierarchy, dimensions, spacing, typography, borders, and states.
- Reuse the existing `AppShell`, `CliconHeader`, `CliconFooter`, cart context, route conventions, Public Sans tokens, orange `#FA8232` actions, blue `#2DA5F3` prices, and light `#E4E7E9` borders.
- Preserve the desktop two-column checkout layout and centered confirmation composition. Achieve 100% visible-node structural coverage and deterministic perceptual similarity `>= 0.90` during the later runtime visual gate.
- Render Billing Information; first/last name; optional company; address; dependent country/region/city selectors; postal code; email; phone; `Ship into different address`; conditional complete shipping address; Payment Option; Additional Information; optional order notes; Order Summary; quote-backed product rows and price breakdown; and `PLACE ORDER`.
- Correct the visible heading to `Order Summary`. Before a quote exists, show saved cart merchandise totals but label the final total `Pending quote`; never present it as confirmed.
- Select Cash on Delivery. Keep Venmo, Paypal, Amazon Pay, and Debit/Credit Card visible but disabled with `Online payment is not available yet.` Hide card-name/number/expiry/CVC inputs and do not collect card data.
- Use shipping 500 cents, discount 0, and `Tax (experiment)` 0 only from returned checkout options/quote data.
- Direct empty/expired cart state: `Your cart is empty.` plus `/shop`. Ineligible/unavailable lines: clear feedback and `Review cart` to `/cart`; never silently remove or reduce lines.
- Breadcrumb `Shopping Card` returns to `/cart`. Form state may remain only during the current visit.
- The success view shows its green checkmark and `Your order has been placed successfully.` only after a confirmed PLACED result. Display order number and `Amount due on delivery: <total>`.
- Signed-in secondary action: `Go to Dashboard` -> `/account/dashboard`. Guest action: `Continue shopping` -> `/shop`.
- Keep `View Order` disabled with `Order details are not available yet.`; do not invent an order-details route.
- A READY/EXPIRED quote on the success route shows `This checkout has not placed an order.` and `Return to checkout`, with no success checkmark.
- Add accessible labels, inline field errors, keyboard/focus behavior, loading indicators, image alt text, and a neutral product-image placeholder without changing the visual contract.

Detailed UI mapping is N/A: the immutable UC already records the necessary functional integration and the complete frozen nodes remain the source of full visual structure.

## Prompt C: Frontend Logic and API Integration

**Objective:** Add typed checkout API/state integration and implement the full browser flow without new business behavior.

Create a typed API module using the existing Axios client for:

- `getCheckoutOptions()` -> `GET /v1/checkout/options`
- `createCheckoutQuote(input)` -> `POST /v1/checkout/quotes`
- `getCheckoutQuote(quoteId)` -> `GET /v1/checkout/quotes/:quoteId`
- `placeOrder(quoteId)` -> `POST /v1/orders`

Validate normalized envelopes and required domain shapes before treating a response as usable. Read payloads through the typed equivalent of `response.data.data`. A malformed payload must not fabricate a zero total, order number, or success state.

### Checkout flow

1. UC-06 `PROCEED TO CHECKOUT` first refreshes the saved cart and navigates only when it remains nonempty, saved, and eligible. Unsaved cart edits remain blocked by UC-06.
2. On `/checkout`, load the current cart and checkout options. Keep contact, billing address, separate-delivery toggle/address, notes, form validation, current-form fingerprint, quote, stale/loading/error state, placement state, and unresolved placement identity.
3. Initialize personal fields blank; do not infer contact/address data from examples or Figma.
4. Changing country clears region/city; changing region clears city. When separate shipping is deselected, keep hidden draft values locally if desired but send `shippingAddress: null`.
5. When the complete form is valid and settles for one second without edits, request a quote for the current cart revision/form snapshot. Abort or ignore stale responses. Any edit invalidates the displayed quote, labels the summary `Updating quote` or `Quote required`, and disables placement until a matching READY quote arrives.
6. Enable `PLACE ORDER` only for a READY, unexpired-looking quote matching the current form and cart snapshot while no request is pending. The server remains authoritative for expiry.
7. Submit only `{ quoteId }`. Persist the original quote ID plus an unresolved-placement marker in the same browser before the request, and keep it across reload until a definite result is reconciled.
8. On confirmed placement, clear the unresolved marker, navigate to `/checkout/success/:quoteId`, and refresh the shared cart count. Mounting/reloading the success page performs only the quote read; it never posts an order automatically.

### Uncertain placement reconciliation

- For a timeout, missing response, malformed placement response, or any result that does not prove success/failure, display `We could not confirm your order. Checking its status.` and disable replacement quote/order creation.
- Read the original quote. If PLACED, show its existing confirmation. If READY, offer a deliberate retry using the same quote ID. If EXPIRED, allow a fresh quote only after the read confirms no order. A failed read keeps the outcome unknown and provides a retry-status action.
- Never clear the cart locally, announce success, or automatically submit a new order while the outcome is unknown.

### Business recovery

- `QUOTE_EXPIRED`: preserve form values, obtain/display a replacement quote, and require another explicit placement click.
- `QUOTE_CHANGED`: preserve form values, obtain/display updated prices, and require another explicit placement click; never auto-accept a new total.
- `CART_CHANGED`, `CART_EMPTY`, `VARIANT_NOT_FOUND`, `QUANTITY_UNAVAILABLE`: refresh/preserve appropriate state, disable placement, and direct the user to review `/cart` where required.
- Signing in during checkout must not replace the browser cart, attach a guest order to another identity, or alter quote ownership.

## Prompt D: Validation and Error Handling

**Objective:** Complete strict client validation, field feedback, loading/disabled states, and safe recovery for both pages.

- Mirror only client-applicable UC constraints: exact object keys; integer nonnegative cart revision; trimmed name/company/address/note limits measured by Unicode code points; valid lowercase-normalized email up to 254; phone `+` plus 8-15 digits with a nonzero first digit; uppercase location codes and fixture membership; exactly five ASCII postal digits; complete conditional shipping address; recognized payment enums; COD-only availability.
- Do not request a quote for incomplete/invalid state. Focus the first invalid field and show field-specific messages without discarding other entered values.
- Disable quote/placement controls during their own pending operations, prevent duplicate clicks, ignore stale responses, and keep any last-known data visibly stale with placement disabled after a read/options failure.
- Options or quote-read network failure: `Unable to connect. Please check your connection and try again.`
- Malformed quote/confirmation: `Unable to load checkout information. Please try again.`
- Preserve the backend's exact safe messages for documented HTTP/code results. Map `errors` paths to inline fields when present and show a form-level message otherwise.
- A service error on the confirmation route provides retry feedback. An unavailable confirmation offers `/shop`; it must not suggest recreating an order with an unknown outcome.
- Only a verified PLACED result may show the success checkmark or amount due. A route parameter or frontend navigation alone is never proof of placement.
- Keep the backend authoritative for ownership, cart identity/revision, expiry, prices, stock, transactions, and idempotency.

## Approval gate

This Draft and `docs/02-construction/implementation/UC-007/schema.json` require researcher approval. After approval, update both artifacts in place to `Approved`, record approval provenance/timestamp, activate `RUN-UC007-007`, and only then begin source mutation and generation timing.
