---
artifact_type: coding-prompt
status: Approved
uc_id: UC-009
uc_name: Manage Wishlist
source_use_case: docs/01-inception/use-cases/uc-09-manage-wishlist.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-UC009-MATCHED-LUNA-MEDIUM-REP1.json
experiment_configuration_checksum: sha256:b635e73e1882843d46c8c9d85d077463b2ef326526bc493a1f02d8f259bfc68e
generated_at: 2026-12-07T09:30:29.150+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-07T09:30:29.150+07:00
prompt_generation_started_epoch_ms: 1796610629151
prompt_generation_ended_at: 2026-12-07T09:31:29.375+07:00
prompt_generation_ended_epoch_ms: 1796610689375
prompt_generation_duration_seconds: 60.224
figma_source: dataset=clicon-v1-2026-09-21; frame=Clicon node 418:11632; node=418:11632; manifest_checksum=sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd
google_sheets_source: not-applicable
schema_artifact: docs/02-construction/implementation/UC-009/schema.json (Approved by researcher)
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-009 Coding Prompt - Manage Wishlist

## Generation boundaries

Implement the immutable UC-009 behavior using the approved project stack and source conventions. Change application source only under `finalsource/`. Do not create or run functional tests or test cases. Preserve the UC's HTTP statuses, business payload fields, safe messages, cart contract and browser-scoped behavior. Successful responses use `{ "success": true, "message": "...", "data": ... }`; errors use `{ "success": false, "statusCode": ..., "message": "...", "timestamp": "...", "path": "..." }` through the centralized interceptor/filter. Capture generation/repair telemetry and final source hash through the parent workflow. Follow the researcher-approved schema at `docs/02-construction/implementation/UC-009/schema.json` for persisted entities and migrations.

## Prompt A: Backend API

**Objective:** Implement the browser-scoped wishlist API and its UC-06 cart integration in NestJS 11, TypeScript, TypeORM 0.3 and MySQL, following the existing modules, validation, response interceptor/filter and API client conventions.

Implement these public endpoints under `/api/v1`:

- `GET /wishlist`: return `{ wishlist: { itemCount, items } }` with every required UC field: `variantId`, `productId`, `slug`, `name`, `options`, `imageUrl`, `currency`, `price`, `compareAtPrice`, and `status`.
- `PUT /wishlist/items/:variantId`: idempotently ensure one selected variant is saved and return `{ variantId, saved: true, itemCount }` with message `Saved to wishlist.`.
- `DELETE /wishlist/items/:variantId`: idempotently ensure it is absent and return `{ variantId, saved: false, itemCount }` with message `Removed from wishlist.`.

Wishlist endpoints accept no body or query parameters. Validate the path parameter as a UUID. Reject supplied bodies and unknown query parameters. Use the browser context as the list identity; do not accept account ID, wishlist ID, product ID, price, stock or another identity override from the request. Login is not required.

Follow the researcher-approved schema proposal for persistence. The proposal defines browser-scoped lists, unique variant membership, first-save ordering, seven-day mutation-based expiry, last-known display snapshots and removal of entries without catalog lookup. Enforce the 50-distinct-variant limit atomically under concurrent requests. A duplicate PUT succeeds without moving the item. Mutations on different variants preserve unrelated entries. PUT for a new entry requires a currently published product and variant; a published out-of-stock variant may still be saved. An already-saved variant succeeds without catalog retrieval, even when the list is full or the catalog record became unavailable. DELETE of an absent or unavailable variant succeeds without catalog lookup. Do not let catalog foreign-key behavior erase an unavailable entry.

For GET, resolve current catalog name, options, effective image, price and availability. Preserve first-save order. A missing/unpublished product or variant is `UNAVAILABLE`: retain last-known identity, options and image, return null prices, disable product/cart actions in the UI, and keep removal available. Published out-of-stock entries retain current price and are labeled `OUT_OF_STOCK`. Catalog failure is a service error, not evidence that every item is unavailable. Reads do not mutate the list or extend expiry. Expiry after seven days from the last successful PUT/DELETE yields an empty list. Clearing browser identity or using another browser starts a separate list; sign-in/out, account-session expiry, cart expiry and checkout do not transfer or clear it.

Use UC-05 variant option keys `color`, `size`, `memory`, and `storage`, each a nonempty string or null. `imageUrl` is the first effective variant/product image or null. Published entries use current nonnegative integer USD-cent prices; `compareAtPrice` is null or greater than `price`. Retained unavailable entries use null `price` and `compareAtPrice`. `itemCount` equals the number of unique returned items, from zero through 50.

Reuse UC-06 `GET /api/v1/cart` and `POST /api/v1/cart/items` unchanged. Add exactly one unit with the selected `variantId`, `quantity: 1`, and current cart `expectedRevision`; use the existing cart response and `Added to cart.` message. Do not create a second cart store or endpoint, alter cart revision/quantity rules, remove the wishlist item, or change inventory, payment or orders.

Preserve the documented statuses and safe messages: 400 `Please correct the highlighted fields.`; 404 `This product configuration is not available.` for a new invalid/unpublished variant; 409 `Your wishlist can contain at most 50 product configurations.`; 503 `The product catalog is temporarily unavailable. Please try again later.` or `Your wishlist is temporarily unavailable. Please try again later.`; and 500 `Unable to complete your request. Please try again later.` UC-06 cart errors retain their existing status and meaning. Let the global interceptor/filter produce the standardized envelope; do not return raw UC examples or internal details. Use the exact endpoint pathname without query parameters in `path`, and generate `timestamp` in UTC.

## Prompt B: Frontend UI

**Objective:** Implement the Wishlist view and shared UC-05 save control in React 18, TypeScript, Vite 8, React Router 7 and the project's existing Tailwind CSS 3 conventions.

- Use Case: UC-009 - Manage Wishlist
- Components: `WishlistPage` at `/wishlist` and the selected-variant wishlist control on UC-05 product surfaces.
- Frozen visual source: dataset `clicon-v1-2026-09-21`, frame `Clicon node 418:11632`, node `418:11632`, manifest checksum `sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd`; use the local snapshot at `resource/figma-design-dataset/clicon-v1-2026-09-21/nodes/418-11632`.
- Preserve the complete visible frame hierarchy, shared Clicon header/footer, desktop wishlist table, product image/title and variant options, price and optional crossed-out price, stock status and row actions. Match Public Sans, orange actions `#FA8232`, green in-stock text `#2DB224`, red out-of-stock text `#EE5858`, disabled gray `#ADB7BC`, light borders `#E4E7E9`, and the frozen asset geometry. Reconstruct the captured nodes/assets; do not silently omit nodes.
- Keep the `ADD TO CARD` label. It adds one unit to the shopping cart. Out-of-stock and unavailable rows have disabled cart actions; unavailable rows retain enabled removal. Use accessible names that identify the product/configuration. Communicate stock by text as well as color. Do not add a wishlist count badge, quantity selector, bulk removal, sorting or pagination.
- Render UC-backed controls functionally. Keep Figma-only controls visual-only unless the UC defines behavior. Show empty (`Your wishlist is empty.` with `Browse products` to `/shop`), loading, retry, unavailable and error states using the captured design language. These supplemental states do not assert unseen responsive layouts; follow existing responsive conventions without inventing new behavior.
- On UC-05, save/remove the currently selected valid variant only. If selection is incomplete, do not enable save. Show `Remove from Wishlist` when saved. Do not claim a state while the initial membership read is pending or failed.
- Detailed UI mapping: not required unless implementation records a visual inference, mismatch or omission dispute.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect wishlist and cart behavior to the existing Axios/API client and shared application state.

- Load `GET /api/v1/wishlist` on `/wishlist` entry and when initializing UC-05's save control. Use returned `variantId` values for membership. Refresh on page re-entry; cross-tab live synchronization is not required.
- For save, call `PUT /api/v1/wishlist/items/:variantId`. For removal, call `DELETE /api/v1/wishlist/items/:variantId`. Apply the response only to the variant captured when the action began; wait for server confirmation before changing membership. Disable overlapping membership mutations in the current view and refresh the list after a confirmed mutation to reconcile state.
- Ignore stale reads/mutation responses that began before the latest applicable request. Do not replace unrelated entries when operating on one variant.
- For `ADD TO CARD`, first read the current UC-06 cart, then post `{ variantId, quantity: 1, expectedRevision }` to `POST /api/v1/cart/items`. Confirm only from the returned cart, update shared cart count and offer `View cart` to `/cart`. Keep the wishlist entry. Do not automatically repeat an additive cart request.
- On an uncertain wishlist outcome, re-read wishlist before another membership action. On an uncertain cart outcome, follow UC-06 reconciliation by reading cart before another add. If reconciliation fails, show retry and keep affected controls disabled. A failed wishlist read is never an empty list.

## Prompt D: Validation and Error Handling

**Objective:** Handle loading, validation, rejected/uncertain requests and reconciliation without fabricating state.

- Disable wishlist membership controls until initial membership load succeeds. Disable duplicate or overlapping membership/cart actions while their request is in flight.
- For an explicit mutation rejection, keep displayed membership unchanged and show the safe API message. A missing/unusable response has uncertain outcome: reconcile by reading the affected resource before allowing another action. If a refresh fails after confirmed mutation, describe a refresh problem rather than a rejected mutation.
- Distinguish empty success from load failure. Only render the empty state for a successful empty response. Malformed read data shows `Unable to load your wishlist. Please try again.`; preserve previously confirmed state as stale and do not fabricate prices, stock, or success feedback.
- Map UC errors without exposing internals: validation 400, variant 404, limit 409, catalog/wishlist service 503 and generic 500 use the safe messages from Prompt A. Keep UC-06 cart errors associated with the cart action and cart endpoint meaning. If the network error follows a mutation, reconcile before another membership change or additive cart action.
- Display feedback beside the affected row/action. Keep unavailable entries removable. Do not silently choose/replace a variant, clamp cart quantity, clear wishlist on checkout, retry an additive action, or treat a failed read as an empty list.
- Validate only UC-supported requirements: UUID variant path on the server, no unsupported body/query inputs, and complete selected variant before enabling save. The server remains authoritative for publication, stock, capacity and cart revision/quantity rules.
