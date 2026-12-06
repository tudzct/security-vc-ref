---
artifact_type: coding-prompt
status: Approved
researcher_approved_at: 2026-12-06T21:56:29+07:00
researcher_approval_source: approval in chat
uc_id: UC-006
uc_name: Manage Shopping Cart
source_use_case: docs/01-inception/use-cases/uc-06-manage-shopping-cart.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-UC006-MATCHED-LUNA-MEDIUM-REP1.json
experiment_configuration_checksum: sha256:f8b73db58d1bc89883b2486260424b7a7dd295579c9ff08d002cfb524d346abb
approved_schema_artifact: docs/02-construction/implementation/UC-006/schema.json
generated_at: 2026-12-06T21:55:07+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-06T21:55:07.637+07:00
prompt_generation_started_epoch_ms: 1796568907637
prompt_generation_ended_at: 2026-12-06T21:55:07.684+07:00
prompt_generation_ended_epoch_ms: 1796568907684
prompt_generation_duration_seconds: 0.047
figma_source: dataset=clicon-v1-2026-09-21; frame=Clicon node 493:14954; node=493:14954; manifest_sha256=b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-006 Coding Prompt - Manage Shopping Cart

## Generation boundaries

Implement only the immutable UC-006 behavior and approved schema. Use the checksum-verified local Figma snapshot named in the metadata; reconstruct every visible node/group and preserve the frame hierarchy, typography, spacing, colors, icons and assets. Keep Figma-only controls visual-only unless UC-006 defines behavior. UC-required states absent from the frame must be added with the closest existing hierarchy and design tokens, and recorded as visual inference. Apply the shared `{success: true, message, data}` success envelope and centralized safe error envelope while preserving UC statuses, domain fields and safe messages. Generate source only under `finalsource/`. Do not create or run functional tests or test cases. Follow existing project architecture, pinned package versions, source conventions and response handling. Record generation/repair telemetry and final source hash through the workflow.

## Prompt A: Backend API

**Objective:** Implement the browser cart API, persistence and server-side validation in NestJS.

Create these public endpoints; login is not required:

- `GET /api/v1/cart` — read the current browser cart.
- `POST /api/v1/cart/items` — add one selected variant and quantity.
- `PUT /api/v1/cart` — atomically save the complete desired set of existing cart lines and quantities.

Use the approved schema at `docs/02-construction/implementation/UC-006/schema.json` and its approved browser-identity contract. Resolve the cart from the implicit browser identity; do not accept account ID or cart ID in a request body or query. Persist the random browser token only as its SHA-256 hash. Keep this cart independent of sign-in, sign-out and account-session expiry. Do not merge carts.

Requests:

- GET has no body or query parameters.
- POST requires `{ variantId: UUID, quantity: integer 1..99, expectedRevision: nonnegative integer }`.
- PUT requires `{ expectedRevision: nonnegative integer, items: array of 0..50 unique { variantId: UUID, quantity: integer 1..99 } }`. PUT can only retain/update/remove existing variants; additions use POST. Reject unknown fields and query parameters.

Behavior:

- Return HTTP 200 and the complete cart for each successful operation. Messages: `Cart retrieved.`, `Added to cart.`, `Cart updated.`
- Success payload under `data`: `{ cart: { revision, currency: "USD", items, itemCount, totals, eligibleForCheckout } }`. Each item has `variantId`, `productId`, `slug`, `name`, `options`, `imageUrl`, `quantity`, `maxQuantity`, `status`, `unitPrice`, `compareAtPrice`, `lineTotal`.
- Preserve first-added line ordering. A variant occurs at most once. POST merges quantity only by `variantId`; never clamp quantities silently.
- Compare `expectedRevision` to the stored revision before interpreting the requested list. On mismatch, make no changes and return HTTP 409 `CART_CHANGED`. Use a transaction/locking strategy so concurrent operations cannot overwrite newer cart state. A successful POST/PUT, including unchanged PUT, increments revision once. Reads and rejected mutations do not.
- Validate against current published catalog data and `maxQuantity`. PUT must be all-or-nothing. Do not accept prices, totals, discounts or availability from the client. Use current catalog prices in integer USD cents. `lineTotal = unitPrice × quantity`; unavailable values are null. `subtotal` is null if a line total is null, otherwise the sum; empty subtotal is 0. `discount=0`, `shipping=null`, `tax=null`, `estimatedTotal=subtotal`, `isFinal=false`. `eligibleForCheckout` is true only for a nonempty all-AVAILABLE cart.
- Status is exactly `AVAILABLE`, `OUT_OF_STOCK`, `QUANTITY_EXCEEDED` or `UNAVAILABLE`. Missing/unpublished product/variant takes precedence; otherwise `maxQuantity=0` means OUT_OF_STOCK; quantity above current positive max means QUANTITY_EXCEEDED. Retain last-known product/variant display identity, options and image for unavailable saved lines; keep lines removable. An unavailable line has null `unitPrice`, `compareAtPrice`, and `lineTotal`; its maxQuantity is 0 when UNAVAILABLE.
- Successful mutations renew browser-cart expiry to seven days. Reads do not extend it. An expired cart returns a fresh empty cart with revision 0. Cart reads/mutations do not reserve/decrement stock or create orders.
- Keep errors and messages exactly as defined in UC-006. Return: 400 `VALIDATION_ERROR` / `Please correct the highlighted fields.`; 404 `VARIANT_NOT_FOUND` / `This product configuration is not available.`; 409 `QUANTITY_UNAVAILABLE` / `The requested quantity is not available. Review your cart.`; 409 `CART_LIMIT_REACHED` / `Your cart can contain at most 50 product configurations.`; 409 `CART_CHANGED` / `Your cart changed. Review it before trying again.`; 503 `CATALOG_UNAVAILABLE` / `The product catalog is temporarily unavailable. Please try again later.`; 503 `CART_UNAVAILABLE` / `Your cart is temporarily unavailable. Please try again later.`; 500 `INTERNAL_ERROR` / `Unable to complete your request. Please try again later.`
- Error details may include `errors` only for `VALIDATION_ERROR`, keyed by request field path. Use the centralized error filter to produce `{ success: false, statusCode, message, timestamp, path }`; do not expose internals. A catalog outage is not a missing product or an empty cart.

Implement a cart feature module/controller/service/entities/repository/migration using project NestJS/TypeORM patterns. Keep `synchronize: false`. Reuse UC-04/UC-05 catalog identities and existing catalog services/entities as appropriate. Do not add coupon, shipping/tax calculation, checkout, payment, order or inventory mutation behavior.

## Prompt B: Frontend UI

**Objective:** Build the `/cart` page to match the frozen Figma frame and the UC-006 states.

- Use Case: `UC-006 - Manage Shopping Cart`
- Component: `CartPage`
- Technologies: React 18, TypeScript, Vite 8, React Router 7 and the existing frontend styling system.
- Figma: local dataset `clicon-v1-2026-09-21`, node `493:14954`, frame `Clicon node 493:14954`, manifest checksum in frontmatter.
- Reuse the current `AppShell`, shared header/footer, breadcrumb, API client and CSS conventions. Add `/cart` to existing routing. Keep the shared header cart icon linked to `/cart` and its badge synchronized with persisted `itemCount`.
- Reconstruct the frame's `Shopping Card` table, product identity/options, current price, quantity controls, remove icon, `RETURN TO SHOP`, `UPDATE CART`, `Card Totals`, coupon panel, checkout action and footer. Preserve the 1920 × 1504 desktop composition, Public Sans typography, orange `#FA8232`, blue `#2DA5F3`, border `#E4E7E9`, body text `#191C1F`, and all visible frame assets/nodes.
- Implement only UC-defined behavior. Checkout remains disabled with `Checkout is not available yet.`; coupon controls remain disabled with `Coupon application is not available yet.` Do not invent routes or APIs for them. Use `Coupon code` as the input placeholder instead of the source's `Email address` label.
- Show empty cart with `Your cart is empty.` and `RETURN TO SHOP`; keep checkout disabled. Show `Unsaved cart changes.` while draft differs from stored state and explain that navigation/reload discards draft edits. Allow saving an empty draft. Show unavailable/out-of-stock/excess-quantity lines with textual status, disabled controls as specified, and a remove action. Accessible labels for quantity/remove controls must identify the product/configuration.
- Do not copy sample prices, shipping, discount or tax. Show `Calculated at checkout` for shipping and tax, zero discount, and `Estimated total`. Calculate line totals from current unit price × quantity. Display an em dash with an availability explanation for null monetary values; do not show `$0.00`.
- Add loading, read failure/retry, validation, conflict, service failure and uncertain mutation states without claiming the Figma frame separately depicts them. No separate mobile design is asserted.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect the cart page, shared header and UC-05 add-to-cart action to the cart API.

- Add typed API functions for GET/POST/PUT using the existing Axios client and normalized success envelope. Consume the UC payload from `response.data.data` (or its typed API-client result).
- Maintain a server snapshot and separate local draft keyed by `variantId`. GET initializes both; header count always follows persisted `itemCount`. On the product page, read the cart revision before enabling add. Do not convert a failed read into an empty cart.
- POST the selected variant, increment quantity and latest revision. Prevent overlapping mutations. Show `Added to cart.` only after a usable successful response, update the snapshot/header and link to `/cart`.
- Quantity/remove actions edit only the local draft. Show provisional subtotal/line values while dirty. Enable UPDATE only for a changed, valid draft with no request in progress. PUT the full remaining variant list with the snapshot revision.
- On success, replace snapshot and draft with returned state, clear dirty state and update header count. Never keep locally guessed success totals. On business conflict, reload and discard stale draft as specified. Ignore stale responses after navigation or a newer load.
- After a mutation response is missing or unusable, mark the outcome uncertain, disable further mutations until a successful GET reconciles state, and never automatically resend POST. Preserve edits after explicit rejection; apply documented conflict/uncertain-outcome reconciliation behavior.
- Checkout stays disabled while loading, dirty, errored, ineligible or unintegrated. If its owning UC is later integrated, refresh a clean cart before handoff; checkout must independently obtain a quote.

## Prompt D: Validation and Error Handling

**Objective:** Enforce the UC request contract and present safe, specific recovery behavior.

- Backend: reject unknown body fields/query parameters; validate UUIDs, integer quantity 1–99, nonnegative integer revision, list length 0–50, and duplicate variant IDs. PUT IDs must already exist in the current cart. Check revision before interpreting line membership; enforce current catalog publication, availability and `maxQuantity`. Never partially save or silently clamp. Permit removals even for unavailable lines. Map validation errors to field paths.
- Frontend: available quantity minus stops at 1 and plus at `maxQuantity`; for `QUANTITY_EXCEEDED`, minus can reduce toward current max and plus stays disabled. OUT_OF_STOCK and UNAVAILABLE quantities cannot be edited but the line can be removed. Disable UPDATE unless the draft is changed, valid and idle.
- Preserve exact UC status codes/messages and centralized safe envelopes. Distinguish `CART_CHANGED`, unavailable variant, out-of-stock/excess quantity, empty cart and service failure. A failed read offers retry and is never shown as empty.
- On `CART_CHANGED`, reload, discard stale draft and show `Your cart changed. Review it before trying again.` On uncertain mutation, show `We could not confirm the cart change. Reload your cart before trying again.` and require a successful read before further mutation. Never auto-replay POST.
- For network read failure with no response, show `Unable to connect. Please check your connection and try again.` Preserve edits on explicit validation/service rejection; do not claim persistence until confirmed.
