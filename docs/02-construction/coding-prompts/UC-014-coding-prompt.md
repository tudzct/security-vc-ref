---
artifact_type: coding-prompt
status: Approved
uc_id: UC-014
uc_name: View Browsing History and Control Recording
source_use_case: docs/01-inception/use-cases/uc-14-view-browsing-history.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-UC014-LUNA-MEDIUM-MATCHED-REP1.json
experiment_configuration_checksum: sha256:348a564a61b865d89980e8e49abcd59494bc39e333c228fa1fafaa6bb1997e70
generated_at: 2026-12-08T08:37:35.334+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-08T08:36:12.762+07:00
prompt_generation_started_epoch_ms: 1796693772762
prompt_generation_ended_at: 2026-12-08T08:37:35.334+07:00
prompt_generation_ended_epoch_ms: 1796693855335
prompt_generation_duration_seconds: 79.223
figma_source: clicon-v1-2026-09-21 / node 478:12199 / Clicon node 478:12199
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
schema_proposal: docs/02-construction/implementation/UC-014/schema.json (Draft; researcher approval required before schema or migration edits)
---

# UC-014 Coding Prompt - View Browsing History and Control Recording

## Generation boundaries

Use the immutable UC-014 at `docs/01-inception/use-cases/uc-14-view-browsing-history.md`, the approved project contracts, the approved schema proposal at `docs/02-construction/implementation/UC-014/schema.json`, and the activated Figma snapshot. Generate source only under `finalsource/`. Preserve UC behavior and HTTP statuses. Wrap every success payload as `{ "success": true, "message": "<safe UC message>", "data": <domain payload> }`; errors use the centralized `{ "success": false, "statusCode": <status>, "message": <safe message>, "timestamp": "<UTC ISO-8601>", "path": "<pathname>" }` envelope. Do not bypass the response interceptor or exception filter. No functional tests or test cases. Capture generation/repair telemetry and the final source hash through the parent workflow.

Do not begin source or migration changes until the researcher has approved this Draft prompt and the exact Draft schema proposal. After approval, run activation and model/run assignment resolution are separate mandatory gates.

## Prompt A: Backend API

**Objective:** Implement authenticated customer browsing-history persistence and APIs in the existing NestJS account/catalog architecture. Use the proposed schema exactly after it is approved; keep `synchronize` disabled and use a reviewable migration. Do not alter catalog, profile, cart, wishlist, comparison, inventory, checkout, or order behavior.

Implement these protected endpoints for the current signed-in, verified customer, resolving customer ownership only from the authenticated session:

- `GET /api/v1/account/browsing-history`
- `PUT /api/v1/account/browsing-history/preference`
- `POST /api/v1/account/browsing-history/views`

`GET` accepts only `q`, `date`, `page`, and `revision`; it has no body. `q` is an optional trimmed string up to 100 Unicode code points; empty means no name filter. `date` is an optional valid `YYYY-MM-DD` UTC calendar date; an out-of-retention date returns no matches. `page` is a positive decimal integer, defaults to 1, and page size is fixed at 20. `revision` is a nonnegative decimal integer, required only for page > 1. Page 1 rejects revision. Reject repeated or unknown query keys, GET bodies, and filters that differ within an appended page sequence.

`PUT` accepts exactly `{ "enabled": <boolean> }`. `POST` accepts exactly `{ "productId": <UUID> }`. Reject extra fields/query parameters and invalid types. Never accept customer ID, client timestamps, variant ID, or client-supplied product display data.

Implement the domain rules:

- A new customer preference defaults to enabled with revision 0. Explicit preference writes are idempotent: advance revision only when the persisted value actually changes. Disabling keeps existing entries; enabling does not backfill.
- Record once per successful eligible product-route visit, from UC-05 after the product detail rendered. The product GET stays read-only. Re-renders, tabs, images, prefetches, variant changes and history-page opens are not visits. Do not retry or queue failed writes.
- Check the persisted preference before catalog lookup. If disabled, return `recorded: false` without catalog access or entry creation. If enabled, require the supplied product to be currently publicly available; otherwise return HTTP 404 with the UC safe message and create no entry.
- Store at most one entry per customer/product/UTC calendar date. A repeated view updates server `lastViewedAt`, saved name and effective image while preserving that day's entry ID. A later UTC date creates another entry. Server time and the authenticated customer determine ownership and date.
- Retain today plus the preceding 29 UTC dates, capped at 200 entries per customer. Remove expired rows and then oldest `lastViewedAt` first, breaking ties by ascending entry ID. Reads do not extend retention. Cleanup that changes membership advances revision; cleanup with a recorded view is included in that operation's single increment.
- Advance the shared per-customer history revision once for each successful recorded view, actual preference change, or cleanup that changes membership. A skipped disabled view and no-op preference write do not advance it. Serialize view upserts, preference writes, cleanup and revision changes per customer in a transaction so pages observe a consistent revision/membership state.
- Search saved product-name snapshots using a case-insensitive literal substring (not fuzzy or regex); combine search and exact UTC view date with AND before pagination. Order by `lastViewedAt DESC`, then `id DESC`. `totalItems` is the full matching retained count; `hasMore` is true exactly when `page * pageSize < totalItems`; valid pages beyond the end return an empty list and `hasMore: false`.
- Check a page > 1 revision after required cleanup. A changed revision returns HTTP 409; the client must reload page 1 and stop appending.
- Project current UC-04 product summaries after filtering. A product no longer publicly available remains in history with saved name/image and `product: null`; show it as unavailable. Do not snapshot historical price, rating, badge, or selected variant.
- Retain data and preference across sign-out, session expiry and password changes. Do not import guest history or couple records to browser cart/wishlist/comparison identity.

Return HTTP 200 success messages and domain payloads exactly:

- GET: message `Browsing history retrieved.`; payload `{ enabled, revision, timeZone: "UTC", page, pageSize: 20, totalItems, hasMore, entries }`.
- Each entry: `{ id, viewDate, lastViewedAt, productId, savedName, savedImageUrl, product }`. `viewDate` is `YYYY-MM-DD`; `lastViewedAt` is a server-generated ISO-8601 UTC instant. `product` is the current UC-04 summary or `null`.
- Preference PUT: message `Browsing history preference saved.`; payload `{ enabled, revision }`.
- View POST: message `Product view processed.`; payload `{ recorded }`.

Preserve the UC's HTTP statuses and safe messages: 400 `Please correct the highlighted fields.`; 401 `You must sign in to continue.`; 404 `This product is not available.`; 409 `Your browsing history changed. Reload to see the latest entries.`; 503 catalog failure `The product catalog is temporarily unavailable. Please try again later.`; 503 history failure `Browsing history is temporarily unavailable. Please try again later.`; 500 `Unable to complete your request. Please try again later.`. Use the centralized safe error envelope; do not expose internal exception text or bypass the global filter. Optional UC error codes/field details must not expand the approved centralized envelope.

## Prompt B: Frontend UI

**Objective:** Build the browsing-history page in React, TypeScript and Tailwind CSS using the complete frozen design snapshot and the existing Clicon shell.

- Use Case: UC-014 — View Browsing History and Control Recording
- Component/page: `BrowsingHistoryPage` at `/account/browsing-history`
- Technologies: React 18, TypeScript, Vite 8, Tailwind CSS 3, React Router 7; follow declared package/lockfile versions and existing component conventions.
- Figma source: frozen dataset `clicon-v1-2026-09-21`, node `478:12199`, frame `Clicon node 478:12199`; manifest checksum `sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd`.
- Local snapshot: `resource/figma-design-dataset/clicon-v1-2026-09-21/nodes/478-12199/`; verify the dataset checksums before implementation. Do not fetch from the Figma URL embedded in the immutable UC.
- Detailed UI mapping: not required.
- Required elements: shared navigation, breadcrumb, account sidebar with Browsing History enabled, page heading, accessible recording switch, search input, single-date filter, `Dates shown in UTC` label, dated bordered product groups, current product cards, Load more control and shared footer.

Reconstruct all visible nodes/groups, hierarchy, spacing, typography, colors, assets and card composition from the snapshot. Match the desktop four-card rows and responsive wrapping. UC-backed controls are functional; Figma-only content remains visual-only without invented routes or APIs. Use current product cards for available products. Unavailable entries show retained identity and an `Unavailable` label with disabled navigation. Do not add delete/clear-history controls, quick-add, review submission, or unobserved purchase interactions. The UTC label and empty/no-match/off/error states are UC/project supplements. The frontend skill must achieve 100% visible-node coverage and deterministic perceptual similarity `>= 0.90`, with Docker runtime screenshot evidence. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect the browsing-history page and eligible UC-05 product-detail visits to the three APIs through the existing shared API client.

On page entry, resolve the current session and request page 1. Keep filters, loaded entries, revision, preference, pending states and feedback. Keep `q` and `date` in the browser URL; refresh reconstructs filters and fetches page 1. Do not restore stale appended pages after reload.

- GET `/api/v1/account/browsing-history` query: current `q`/`date`, `page`; include `revision` only for page > 1.
- PUT `/api/v1/account/browsing-history/preference` body: `{ enabled }`.
- POST `/api/v1/account/browsing-history/views` body: `{ productId }`.
- Consume normalized success data from the shared client and validate the domain payload before rendering it.

On search Enter/submit or date selection, cancel/obsolete prior reads, clear the loaded page sequence and fetch page 1. Load more uses unchanged filters and current revision; append only a successful consistent response and merge entries into existing UTC date headings. A 409 clears the append path and offers reload of page 1. Hide Load more when `hasMore` is false and disable it while pending.

Preference success updates the saved value and reloads page 1 because revision may have changed. If the result is unknown, show the switch as unresolved and disable further toggles until a read confirms persisted state. A failed follow-up read means refresh failed, not that the preference write failed.

After a successful eligible UC-05 product route renders for an authenticated customer, submit one separate record request for that product ID. Do not record on rerender, configuration change, prefetch, tab/image change or account switch. A failed optional write is nonblocking, silent, and not retried. On expired authentication, clear account history and return from the history page to `/sign-in`; keep public product viewing available and stop recording.

## Prompt D: Validation and Error Handling

**Objective:** Enforce UC-declared request validation, pending states and safe user feedback without inventing additional business rules.

- Backend: validate exact bodies, UUID, trimmed query length, valid calendar date, positive decimal page, nonnegative decimal revision, query uniqueness and allowed keys. GET rejects request bodies. The server owns customer identity, UTC clock, preference, retention and revision.
- Search: Enter or the search control submits; trim input and treat empty as no name filter. Date selection applies immediately using explicit conversion between the UI's `DD/MM/YYYY` display and API `YYYY-MM-DD`; never parse ambiguous local dates silently. Filter changes reset pagination to page 1.
- Loading: disable the switch during a known pending write; keep it unresolved and disabled after an unknown result until reread. Disable Load more during its request. Prevent duplicate page actions. Keep prior entries visible during Load more failure and show a page-level retry action.
- Feedback: distinct messages for empty history (`You have no browsing history yet.` with `/shop` action), no matches (`No browsing history matches your filters.` with clear-filters action), empty while recording is off (`Browsing history is off. Turn it on to save future product views.`), stale page (`Your browsing history changed. Reload to see the latest entries.`), and service/data failure (`Unable to load browsing history. Please try again.`). Missing/invalid response data is an error, never an empty list.
- API errors: show the UC's safe message for 400, 401, 404, 409, 503 and 500; do not surface internal details. On 401 in the history page, clear personal history and navigate to `/sign-in`. On optional view-record failure, leave the public product page usable and do not claim the view was saved.
- Do not call APIs for invalid input. Do not automatically retry writes, replay guest/offline/disabled activity, fabricate a saved preference, or add unsupported validation/behavior.
