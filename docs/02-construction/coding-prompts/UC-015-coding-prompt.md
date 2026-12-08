---
artifact_type: coding-prompt
status: Approved
uc_id: UC-015
uc_name: View Account Order History
source_use_case: docs/01-inception/use-cases/uc-15-view-order-history.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-UC015-LUNA-MEDIUM-MATCHED-REP1.json
experiment_configuration_checksum: sha256:c3b2b374a31933847f1b1451cb968c8714db150589f7cef3fad0dc72a0f21104
generated_at: 2026-12-08T10:15:08.254+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-08T10:13:20.848+07:00
prompt_generation_started_epoch_ms: 1796699600849
prompt_generation_ended_at: 2026-12-08T10:15:08.254+07:00
prompt_generation_ended_epoch_ms: 1796699708254
prompt_generation_duration_seconds: 107.405
figma_source: dataset=clicon-v1-2026-09-21; node=478:10910; frame=Clicon node 478:10910; manifest_checksum=sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd
google_sheets_source: not-applicable
schema_artifact: docs/02-construction/implementation/UC-015/schema.json (Approved)
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-015 Coding Prompt - View Account Order History

## Generation boundaries

Use the immutable UC-015, project rules, approved schema decision, frozen Figma snapshot, and existing source conventions. Generate source code only under `finalsource/`. Do not create or run functional tests or test cases. Preserve UC behavior, HTTP statuses, business fields and safe messages. Apply the shared success envelope `{ success: true, message, data }` and centralized error envelope `{ success: false, statusCode, message, timestamp, path }`; preserve the UC's status and safe message while omitting internal details. Never bypass the central filter/interceptor. Implement persisted changes only as defined in the Approved `schema.json`; capture generation/repair telemetry and final source hash through the parent workflow.

## Prompt A: Backend API

**Objective:** Add an authenticated, read-only paginated account order-history endpoint and implement UC-015's explicit account association extension to UC-07 checkout.

Create `GET /api/v1/account/orders` in the existing NestJS account modules. Require the current authenticated, active, verified customer session. Derive the account ID only from trusted server authentication context. The request has no body and accepts only optional `page`: a decimal integer from 1 through 1,000,000, default 1; page size is fixed at 12. Reject signs, fractions, whitespace, repeated or unknown query parameters, and GET bodies with HTTP 400 `VALIDATION_ERROR` and `Please correct the highlighted fields.`

Return HTTP 200 and message `Order history retrieved.` with payload `{ items, page, pageSize, totalItems, totalPages, displayTimeZone }`. Each item contains exactly `id`, `orderNumber`, `orderStatus`, `fulfillmentStatus`, `displayStatus`, `placedAt`, `currency`, `total`, and `itemCount`, mapped from saved order, fulfillment and line-item snapshots. Keep `orderStatus` as `PLACED`; map `ORDER_PLACED`, `PACKAGING`, and `ON_THE_ROAD` to `IN_PROGRESS`, and `DELIVERED` to `COMPLETED`. Use saved total cents and the sum of saved line quantities; do not query current catalog prices. Return at most 12 records ordered by `placedAt DESC, id DESC`. Count and page rows within the same account scope and consistent database view. `totalPages` is `ceil(totalItems / 12)`, including zero for an empty list. An out-of-range positive page returns an empty `items` array and current counts while retaining the requested page. Use `America/Los_Angeles` as `displayTimeZone`.

Select only records whose persisted account association matches the authenticated customer. Never infer or assign ownership from contact email, name, address, order number, browser cart, or request filters. Keep account history independent from UC-07's original-browser confirmation/tracking eligibility. Do not mutate order, inventory, cart, payment, profile, or fulfillment state. If required snapshots, quantities, totals, or fulfillment values are inconsistent, return HTTP 503 `ORDER_HISTORY_UNAVAILABLE` with `Order history is temporarily unavailable. Please try again later.` Unexpected failure returns HTTP 500 `INTERNAL_ERROR` with `Unable to complete your request. Please try again later.` Missing/expired authentication returns HTTP 401 `UNAUTHENTICATED` with `You must sign in to continue.`

Implement the UC's explicitly defined UC-07 integration: when creating a new quote, persist the current authenticated account ID or null for a genuinely unauthenticated guest. Before first placement of an account-bound quote, require that same account to remain authenticated, active and verified; otherwise return HTTP 401 `UNAUTHENTICATED`. A different signed-in account, or a guest quote placed while an account is signed in, returns HTTP 409 `CHECKOUT_ACCOUNT_CHANGED` with `Your checkout account changed. Review a new quote before placing your order.` If identity resolution is unavailable, fail quote/placement with HTTP 503 `CHECKOUT_UNAVAILABLE` and `Checkout is temporarily unavailable. Please try again later.` Copy the quote association to the order inside the existing all-or-nothing placement transaction. A repeated placement returns the existing order before checking current login association and never reassigns ownership. Guest and historical unassociated orders remain unassociated; do not backfill by email. Preserve UC-07's original browser lookup behavior and all existing transaction, inventory, cart, idempotency, and response behavior. Implement this only against the approved `schema.json` contract; do not broaden other UC-07 behavior.

The proposed nullable `account_id` fields, constraints, indexes, migration and deletion policy are in the referenced Draft schema. Wait for approval before any schema-dependent source edits. Follow existing backend layering and keep TypeORM `synchronize` disabled.

For history, return errors through the centralized safe envelope and preserve the exact HTTP status/message above. Do not expose account identity, contact details, address, quote IDs, payment credentials, or internal failure details. The normalized successful response is `{ "success": true, "message": "Order history retrieved.", "data": { "items": [], "page": 1, "pageSize": 12, "totalItems": 0, "totalPages": 0, "displayTimeZone": "America/Los_Angeles" } }`.

## Prompt B: Frontend UI

**Objective:** Build `/account/orders` from the frozen desktop Figma design and the UC-015 behavior.

- Use Case: UC-015 - View Account Order History
- Component: `OrderHistoryPage`
- Technologies: React 18, TypeScript, Vite 8, Tailwind CSS 3, React Router 7
- Frozen design: `clicon-v1-2026-09-21`, node `478:10910`, frame `Clicon node 478:10910`; manifest checksum `sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd`
- Required visible UI: shared Clicon shell and account sidebar; Order History title and active item; table columns Order ID, Status, Date, Total, Action; disabled View Details actions; actual numbered pagination with previous/next controls; timezone label; loading, empty, out-of-range and error states defined by UC-015.

Reconstruct all visible nodes, hierarchy, typography, spacing, borders and colors from the checksum-valid snapshot. Reuse the shared account shell. Enable Order History in implemented account sidebars and link it from the existing dashboard shell. Use saved `orderNumber`, status mapping and saved amounts; display `N items` where N is summed purchased quantity. Format placement dates in `America/Los_Angeles` and show a small timezone label. Render the `IN_PROGRESS` and `COMPLETED` styles from the UC. `View Details` remains visible but disabled with `Order details are not available yet.` Do not fabricate canceled, paid, refunded or other unsupported statuses or orders. Do not invent a mobile layout or routes absent from the frozen frame and UC. UI-only controls from Figma remain visual-only unless the UC defines their behavior. Record any necessary visual inference downstream; no UI-mapping approval gate is required.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect `OrderHistoryPage` to `GET /api/v1/account/orders` using the existing API client and account/session state.

Resolve the current session, parse the canonical browser URL `/account/orders?page=<page>` (omit `page` on page 1), then request the selected page. Keep page state synchronized with reload, back and forward navigation. Replace rows on every successful page load. Invalidate prior pending requests after page/account changes so stale results cannot populate the table. Track account identity, page, rows, counts, loading and feedback state.

Consume the normalized response and use the API client's typed payload (the domain object inside `response.data.data`, or its equivalent). Display the returned items, totals and `totalPages`; do not assume a fixed number of pages. Show all page numbers for up to seven pages; for larger totals show first/last, current and adjacent pages with noninteractive ellipses. Disable previous/next at boundaries and while loading; hide pagination for zero or one page. Mark the active page accessibly. A successful empty result shows `You have no orders linked to this account yet.` and a `Browse products` link to `/shop`. An out-of-range page with positive `totalItems` shows `This page has no orders.` and `Go to first page`.

On HTTP 401, clear displayed account-order data and navigate to `/sign-in`. A failure while changing pages must not show the old rows as belonging to the requested page. Keep history reads read-only and do not attach guest orders to the account.

## Prompt D: Validation and Error Handling

**Objective:** Complete page-query validation, loading behavior and safe feedback.

Accept only one canonical decimal `page` query parameter in the range 1–1,000,000. If the URL contains an invalid value, repeated `page`, unknown query parameters, or a GET body is detected, show feedback and offer an action to open `/account/orders` without the invalid query; do not silently issue a corrected arbitrary query. The backend remains authoritative.

During loading, show the page loading state and disable pagination controls. A page request failure shows `Order history is temporarily unavailable. Please try again later.` with a retry for the current page. An unexpected failure shows the safe generic message and retry. A network failure shows `Unable to connect. Please check your connection and try again.` Malformed list data shows `Unable to load order history. Please try again.` Never display fabricated rows, a successful empty state after a failed request, or stale rows under a new page number. On 401, clear personal rows and navigate to sign-in. Do not add unsupported order actions or extra business behavior.
