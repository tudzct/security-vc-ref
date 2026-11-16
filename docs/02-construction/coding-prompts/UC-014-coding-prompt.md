---
artifact_type: coding-prompt
status: Approved
uc_id: UC-014
uc_name: View and Manage Browsing History
source_use_case: docs/01-inception/use-cases/uc-14-manage-browsing-history.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-CLICON-SOL56-MEDIUM-UC014.json
experiment_configuration_checksum: sha256:fc0ccb4ef575fea39b445c37926150b08e30adf5ba4c5a585cbbb7a2befc7a09
schema_artifact: docs/02-construction/implementation/UC-014/schema.json
schema_status: Approved
approved_at: 2026-11-15T18:17:51.5214391+07:00
approved_by: TungLamLuu
approval_source: "Chat instruction: tiếp tục đi"
generated_at: 2026-11-15T17:25:49.231+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-11-15T17:24:12.599+07:00
prompt_generation_started_epoch_ms: 1794738252600
prompt_generation_ended_at: 2026-11-15T17:25:49.231+07:00
prompt_generation_ended_epoch_ms: 1794738349232
prompt_generation_duration_seconds: 96.632
figma_source: "dataset clicon-v1-2026-09-21; frame Clicon node 478:12199; node 478:12199; manifest sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638; captured 2026-09-21T22:30:00+07:00"
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
unresolved_functional_decisions: none
---

# UC-014 Coding Prompt - View and Manage Browsing History

## Generation boundaries

After both this prompt and `docs/02-construction/implementation/UC-014/schema.json` are explicitly approved, implement the immutable UC-014 contract using the existing React/NestJS application, project rules, that exact approved schema, and existing source conventions. Generate source only under `finalsource/`. Do not create or run functional tests or test cases. Do not alter unrelated authentication, catalog, cart, wishlist, comparison, checkout, profile, address, or order behavior.

Preserve every UC HTTP status, error code, business field, and safe message. Successful endpoint results must pass through the existing response interceptor as `{ success: true, message, data }`. Errors must pass through the centralized exception filter as `{ success: false, statusCode, message, timestamp, path }`, retaining the UC's safe `code` and allowed validation `errors` fields when applicable. Do not handcraft competing envelopes in controllers.

Use the package and lockfile versions already present in `finalsource/`. Keep TypeORM `synchronize: false`; implement only the approved migration and entity contract. Capture first-pass generation telemetry, any later technical/UI/flow repair telemetry, and the final source hash through the parent workflow.

## Prompt A: Backend API

**Objective:** Implement authenticated account browsing-history recording, retrieval, filtering, pagination, preference control, retention, and concurrency behavior.

Extend the existing NestJS account/catalog integration with these three endpoints under the existing `/api` prefix:

1. `GET /api/v1/account/browsing-history`
2. `PUT /api/v1/account/browsing-history/preference`
3. `POST /api/v1/account/browsing-history/views`

All three endpoints are protected by the existing `clicon_session` cookie contract. Resolve a current, active, email-verified customer from the existing browser session. Never accept an account ID from the client. Reject unknown or repeated query keys, unexpected GET bodies, extra JSON body fields, and extra query parameters with HTTP 400 `VALIDATION_ERROR` and `Please correct the highlighted fields.`

Implement the approved schema in the existing account module (or a cohesive browsing-history feature within that module) using TypeORM entities, DTOs, a reviewable migration, and transaction-safe service logic. Reuse the existing customer and catalog identities. Register the new entities and migration explicitly; keep `synchronize: false`.

### History GET

Accepted query parameters:

- `q`: optional trimmed string of at most 100 Unicode code points. Empty means absent. Match `savedName` using a case-insensitive literal substring; escape SQL wildcard characters so the input is not interpreted as a pattern language.
- `date`: optional strict `YYYY-MM-DD` calendar date. An empty or malformed supplied value is invalid. A valid date outside retention produces no matches.
- `page`: positive decimal integer, default `1`; fixed page size is `20`.
- `revision`: nonnegative decimal integer, required when `page > 1` and forbidden on page 1.

Search and date combine with AND. Apply expiry cleanup before pagination revision validation. Page 1 establishes the current revision. Later pages must use the same filters and revision; when membership or preference state has changed, return HTTP 409 `HISTORY_CHANGED` with `Your browsing history changed. Reload to see the latest entries.` A valid page beyond the result set returns an empty `entries` array and `hasMore: false`.

Return HTTP 200, message `Browsing history retrieved.`, and this domain payload inside the shared success envelope:

```json
{
  "enabled": true,
  "revision": 4,
  "timeZone": "UTC",
  "page": 1,
  "pageSize": 20,
  "totalItems": 1,
  "hasMore": false,
  "entries": [{
    "id": "64a16373-c30e-4b41-8738-ab580d6ea875",
    "viewDate": "2026-09-19",
    "lastViewedAt": "2026-09-19T10:00:00.000Z",
    "productId": "c168f6e8-a7e4-4efc-b278-2f96da050e8f",
    "savedName": "Apple MacBook Pro 14-inch",
    "savedImageUrl": "/images/products/macbook-pro-14-front.png",
    "product": {
      "id": "c168f6e8-a7e4-4efc-b278-2f96da050e8f",
      "slug": "macbook-pro-14",
      "name": "Apple MacBook Pro 14-inch",
      "imageUrl": "/images/products/macbook-pro-14-front.png",
      "price": 169900,
      "compareAtPrice": 199900,
      "currency": "USD",
      "ratingAverage": 4.7,
      "reviewCount": 21671,
      "badge": null
    }
  }]
}
```

Every key is required. Order entries by `lastViewedAt` descending, then entry `id` descending. `totalItems` counts retained matching entries before pagination. `hasMore` is true exactly when `page × pageSize < totalItems`. Project `product` from the current published UC-04 card summary after filtering/pagination; set it to `null` when the catalog product is no longer publicly available, while preserving the saved name/image. Treat a temporary catalog query failure as HTTP 503 `CATALOG_UNAVAILABLE`, not as all products being unavailable.

### Preference PUT

Accept exactly:

```json
{ "enabled": false }
```

`enabled` must be a JSON boolean. Set the explicit persisted value rather than toggling an inferred state. In a transaction, lock the customer's preference/revision state. An actual value change advances revision once; a repeated request for the current value does not. Last successfully processed request wins. Disabling never deletes retained entries; enabling never backfills prior disabled/guest/offline views.

Return HTTP 200, message `Browsing history preference saved.`, and `{ "enabled": false, "revision": 5 }` as the domain payload.

### Record POST

Accept exactly:

```json
{ "productId": "c168f6e8-a7e4-4efc-b278-2f96da050e8f" }
```

`productId` must be a UUID. Resolve server time, account, preference, and product; do not accept a client timestamp, variant ID, display fields, or account ID. Lock preference/revision state in the transaction. When recording is disabled, return success with `recorded: false` without a catalog lookup, write, cleanup, or revision increment. When enabled, require a currently published product detail; otherwise return HTTP 404 `PRODUCT_NOT_FOUND` with `This product is not available.`

For an eligible view, upsert at most one row per customer/product/current UTC date. A repeated same-day view preserves the entry ID, updates `lastViewedAt`, refreshes `savedName` and `savedImageUrl`, and moves the entry to the newest position. Run retention/capacity cleanup transactionally: keep today plus the preceding 29 UTC dates and at most 200 entries per customer; evict oldest `lastViewedAt` first with ascending entry ID as tie-breaker. Advance revision exactly once for the successful record operation, including any cleanup it causes.

Return HTTP 200, message `Product view processed.`, and `{ "recorded": true }` or `{ "recorded": false }` as the domain payload.

### Shared backend behavior

- Lazily initialize eligible existing customers with `enabled=true` and `revision=0`; do not backfill every account in the migration.
- Reads never extend retention. Cleanup that changes membership advances revision; catalog display-only changes do not.
- Expiry, capacity removal, recorded views, and actual preference changes advance the same customer history revision.
- Preserve one-entry-per-product/day under concurrent visits with the approved unique constraint and transaction/locking strategy. Map the relevant duplicate race back into the same logical upsert behavior rather than leaking a database error.
- HTTP 401 `UNAUTHENTICATED`: `You must sign in to continue.`
- HTTP 503 `HISTORY_UNAVAILABLE`: `Browsing history is temporarily unavailable. Please try again later.`
- HTTP 500 `INTERNAL_ERROR`: `Unable to complete your request. Please try again later.`
- Optional validation `errors` may map accepted request/query field names to nonempty string arrays. Do not expose SQL, stack, configuration, or internal exception details.

## Prompt B: Frontend UI

**Objective:** Build the complete account Browsing History page and integrate the UC-required controls into the existing Clicon application shell.

- Use case: `UC-014 - View and Manage Browsing History`
- Component: `BrowsingHistoryPage` at `/account/browsing-history`
- Technologies: React 18, TypeScript, Vite 8, React Router 7, Axios, Zustand/Context as appropriate, Tailwind CSS 3
- Frozen design: dataset `clicon-v1-2026-09-21`, frame/node `478:12199`, manifest checksum `sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638`
- Local snapshot: `resource/figma-design-dataset/clicon-v1-2026-09-21/nodes/478-12199`
- Detailed UI mapping: N/A; no mismatch or disputed omission currently requires a separate mapping artifact

Treat the checksum-valid frozen dataset as the complete visual contract. Reconstruct every visible frame/group in the 1921 × 3632 desktop design, including the Clicon header/navigation, breadcrumb/account shell, account sidebar, Browsing History heading area, persisted orange recording switch, search control, DD/MM/YYYY date control and calendar affordance, dated bordered product groups, card separators and four-card desktop rows, centered `LOAD MORE` action, and footer. Reuse Public Sans, the captured spacing, light borders, orange actions/switch, blue prices, and existing Clicon shell assets/components.

Enable the Browsing History sidebar destination at `/account/browsing-history`. Reuse already implemented account/shop destinations. Keep unrelated order-history and payment-card routes visual-only when the design includes them; do not invent navigation or APIs for them.

Render available entries with the existing UC-04 product-card visual language and current catalog values. Card links open `/products/:slug`. Render unavailable entries with retained name/image, a neutral missing-image fallback when needed, an `Unavailable` label, no current price/rating, and disabled navigation. Do not add remove icons, Clear history, quick-add, hover purchase, recommendations, or review submission.

Group cards by UTC `viewDate`, merge a group that spans appended pages, and show `Dates shown in UTC` near the date/filter context. Keep at most four cards per desktop row and preserve responsive wrapping without inventing an unprovided mobile redesign.

Provide UC-required feedback states using the frame's hierarchy and tokens:

- Empty enabled history: `You have no browsing history yet.` plus `Browse products` to `/shop`.
- Empty disabled history: `Browsing history is off. Turn it on to save future product views.`
- Filtered no-match: `No browsing history matches your filters.` plus a clear-filters action.
- Initial read failure, stale-history notice, page-level load-more failure/retry, unresolved preference state, loading, and retry states.

The frontend implementation must later complete the runtime visual gate with 100% visible-node structural coverage and deterministic perceptual similarity `>= 0.90`. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect browsing-history UI and successful product-detail visits to the three normalized APIs without changing public catalog behavior.

Create a typed browsing-history API module using the existing `httpClient`, `ApiSuccess<T>`, and `ApiError` conventions. Validate normalized response shapes before treating saved preference, revision, pagination, or entries as confirmed.

On `/account/browsing-history`:

1. Resolve the existing authenticated session, then load page 1 with optional `q` and `date` from the browser URL.
2. Maintain confirmed `enabled`, current `revision`, filters, current page, loaded entries, `hasMore`, request/pending state, stale state, switch-resolution state, and scoped error feedback.
3. Submit trimmed search on Enter or the search control. Apply a selected date immediately. Convert displayed `DD/MM/YYYY` explicitly to API `YYYY-MM-DD`; never parse it using a locale-dependent or ambiguous convention.
4. When either filter changes, cancel or obsolete prior reads, reset the sequence, update the URL, and fetch page 1. Clearing both restores all retained history.
5. `LOAD MORE` sends the same filters, next page, and current revision. Append only a valid success response, merging the boundary date group. Hide it when `hasMore=false`; keep it disabled while pending.
6. On HTTP 409 `HISTORY_CHANGED`, retain the current visible entries, stop appending, and show `Your browsing history changed. Reload to see the latest entries.` Reloading fetches page 1 with the same filters.
7. Preference changes send an explicit `{ enabled }`. Do not display the optimistic state as persisted. On success, set the confirmed value/revision and reload page 1 because membership revision may have changed. If the response is unusable or the request outcome is unknown, mark the switch unresolved and disable further toggles until a successful history read reconciles it.
8. On HTTP 401, clear personal history state and the existing auth store, then replace navigation with `/sign-in`.

In `ProductDetailPage`, after a successful published product detail has rendered for an authenticated customer, send exactly one background `POST /v1/account/browsing-history/views` for the loaded product ID per deliberate product-route visit. A deliberate reload or later navigation back may record again. Variant changes, component re-renders, gallery/tab interactions, prefetching, and opening history must not issue another record. Prevent a response from a prior account/route from being replayed after an account switch.

History recording is optional and nonblocking: do not replace or obscure a successful product page, prevent cart/wishlist/comparison/purchase actions, retry automatically, queue offline writes, or show a success toast. On recording HTTP 401, clear expired account state and stop authenticated history recording while leaving the public product readable.

Available history cards navigate to the product's current slug and UC-05 default configuration. Browser Back reconstructs the prior `q`/`date` URL and reloads page 1; it need not restore previously appended pages.

## Prompt D: Validation and Error Handling

**Objective:** Complete exact client validation, request concurrency, loading behavior, shape validation, and safe error feedback for UC-014.

Client validation and controls:

- Search: trim; accept at most 100 Unicode code points; empty means no filter.
- Date: accept only a real calendar date entered/displayed as `DD/MM/YYYY`, convert deterministically to `YYYY-MM-DD`, and distinguish invalid input from a valid date with no matches.
- Never call history GET with invalid filter input. The backend remains authoritative for page/revision/query validation.
- Disable only the control whose request would duplicate or conflict: search/filter sequence while the replacement page is being established as appropriate, `LOAD MORE` while pending or stale, and the switch while saving or unresolved.
- Use accessible labels for switch enabled/disabled/pending/unresolved states, semantic status/alert regions, visible focus states, keyboard submission, and non-color feedback.

Error handling:

- No HTTP response: `Unable to connect. Please check your connection and try again.` User-initiated page/switch operations show it visibly; optional background recording may fail silently without claiming success.
- Missing or invalid history response data: `Unable to load browsing history. Please try again.` Never fabricate an empty list, preference, revision, or successful recording result.
- HTTP 400 `VALIDATION_ERROR`: `Please correct the highlighted fields.` Map only returned allowed field errors to their controls.
- HTTP 401 `UNAUTHENTICATED`: clear personal/account state and redirect as defined in Prompt C.
- HTTP 404 `PRODUCT_NOT_FOUND` on background recording: leave the already rendered public product flow unchanged and do not retry.
- HTTP 409 `HISTORY_CHANGED`: retain entries, stop pagination, and offer the required same-filter page-1 reload.
- HTTP 503 `CATALOG_UNAVAILABLE` or `HISTORY_UNAVAILABLE`: show the endpoint's exact safe message for user-initiated history operations and retain any already loaded entries on load-more failure.
- HTTP 500 `INTERNAL_ERROR`: `Unable to complete your request. Please try again later.`

Cancel or ignore obsolete page-1/filter responses so older requests cannot overwrite current filters. Keep successfully loaded entries when only Load more fails and provide a page-level retry. A failed follow-up read after a confirmed preference save is a refresh failure, not a failed preference save. Do not automatically replay preference or record mutations after ambiguous failures.

Do not infer purchases, selected variants, quantities, price history, review activity, guest browsing, or any deletion capability from history data. Implement only the immutable UC-014 behavior and approved schema.
