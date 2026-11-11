---
artifact_type: coding-prompt
status: Approved
approved_at: 2026-11-10T11:59:30.109+07:00
approved_by: TungLamLuu
approval_source: researcher confirmation in Codex chat
uc_id: UC-004
uc_name: Browse, Search and Filter Products
source_use_case: docs/01-inception/use-cases/uc-04-browse-search-filter-products.md
experiment_configuration_artifact: docs/05-experiments/configurations/CONFIG-UC004-20261110-001.json
experiment_configuration_checksum: sha256:9aeddac79de6099110f23504da54eae58f3ea9e8f3ee6220816e7747753722fe
generated_at: 2026-11-10T08:18:45.509+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-11-10T08:17:35.289+07:00
prompt_generation_started_epoch_ms: 1794273455289
prompt_generation_ended_at: 2026-11-10T08:18:45.509+07:00
prompt_generation_ended_epoch_ms: 1794273525509
prompt_generation_duration_seconds: 70.220
figma_source: clicon-v1-2026-09-21 / Clicon node 391:4117 / node 391:4117 / manifest sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-004 Coding Prompt - Browse, Search and Filter Products

## Generation boundaries

Use the approved immutable Clicon use case, project rules, approved database schema record, frozen Figma dataset, and existing source conventions. Generate source code only under `finalsource/`. Do not create or run functional tests or test cases. Preserve UC-004 behavior, HTTP statuses, business payload fields, and safe messages. Normalize every success through `{ success: true, message, data }` and every failure through the centralized `{ success: false, statusCode, message, timestamp, path }` filter; do not reproduce raw error-example extensions outside that shared envelope. Do not add unrelated behavior. Capture generation and repair telemetry plus the final source hash through the parent workflow.

Before entity or migration edits, require the exact UC-004 schema proposal in `docs/02-construction/implementation/UC-004/schema.json` to be `Approved`. Use Docker Compose v2 for build and runtime gates. Do not use native host Node.js or MySQL as a runtime substitute.

## Prompt A: Backend API

**Objective:** Build the public catalog filtering API, its data model-backed business logic, validation, sorting, pagination, and server-side error handling in NestJS 11, TypeScript, TypeORM 0.3, and MySQL.

Create these public endpoints under the existing `/api` application prefix:

- `GET /api/v1/catalog/filters`, with no request body and no accepted query parameters.
- `GET /api/v1/products`, with no request body and these query parameters: trimmed `q` of at most 100 Unicode code points; one `category` slug; repeated `brand` and `tag` slugs with duplicate removal and at most 20 distinct values each; integer-cent `minPrice` and `maxPrice`; optional literal `rating=5`; `sort` in `popular | price_asc | price_desc | newest`; and integer `page` from 1 through 1,000,000. Reject unknown names, repeated scalar parameters, empty slugs, malformed values, values above the documented price limit, and `minPrice > maxPrice`.

Follow the existing Nest module/controller/service/repository conventions. Reuse compatible approved entities if present; otherwise implement only the approved UC-004 schema and migration. Expose published products only. Keep browsing read-only: do not mutate accounts, inventory, orders, carts, or wishlists.

Implement the UC matching rules exactly: complete-phrase case-insensitive substring matching against product name or SKU; direct category match; OR within selected brands; OR within selected tags; AND across filter groups; inclusive integer-cent price bounds; and `rating=5` only when the stored unrounded average equals 5 and at least one review exists. Validate category, brand, and tag slugs against current catalog reference data; unknown values are validation failures.

Apply filtering before ordering and pagination. Use a fixed page size of 24. Sort Most Popular by `popularityScore DESC`, price by current selling price, and Newest by `publishedAt DESC`; break every tie by product ID ascending. If a valid requested page exceeds the last available page, return the last page and its actual page number. For zero matches, return page 1, `items: []`, `totalItems: 0`, and `totalPages: 0`.

`GET /api/v1/catalog/filters` returns HTTP 200 with message `Catalog filters retrieved.` and data containing `currency: "USD"`, all category/brand/tag options in display order, and `priceRange` in cents or `null` when no published products exist. `GET /api/v1/products` returns HTTP 200 with message `Products retrieved.` and data containing `items` plus `pagination`. Every item contains UUID `id`, `slug`, `name`, `imageUrl`, integer-cent `price`, nullable `compareAtPrice`, `currency`, nullable `ratingAverage`, nonnegative `reviewCount`, and nullable `badge`. Pagination contains the actual `page`, fixed `pageSize: 24`, `totalItems`, and `totalPages`.

Use the shared success interceptor so the two domain payloads appear inside `{ success: true, message, data }`. For invalid query input return HTTP 400 with safe message `Please correct the highlighted fields.`; for known catalog unavailability return HTTP 503 with `The product catalog is temporarily unavailable. Please try again later.`; and for unexpected failures return HTTP 500 with `Unable to complete your request. Please try again later.` Let the centralized exception filter produce the standard safe error envelope and endpoint pathname without query text. Do not leak internal errors.

Keep filter options independent of the current product query. Custom price values may fall outside the current catalog range while still remaining valid under the request limits. Supply coherent catalog records so product names, images, prices, options, counts, and relationships describe the same data.

## Prompt B: Frontend UI

**Objective:** Build the complete desktop Shop page for UC-004 from the frozen design.

- Use Case: `UC-004 - Browse, Search and Filter Products`
- Component: `ShopPage` at public route `/shop`
- Technologies: React 18, TypeScript, Vite 8, Tailwind CSS 3, React Router 7, Axios, and the existing state conventions
- Frozen Figma source: dataset `clicon-v1-2026-09-21`, frame `Clicon node 391:4117`, node `391:4117`, manifest checksum `sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638`
- Detailed UI mapping: N/A; no mismatch or disputed inference requires a separate artifact

Treat the frozen dataset as the complete visual contract. Reconstruct the shared Clicon header, navigation, breadcrumb, footer, 1,320 px desktop content area, 312 px sidebar, 24 px main gap, 984 px results area, four 234 px product columns, 16 px grid gaps, and the visible 24-card page structure. Preserve Public Sans; orange active controls `#FA8232`; blue prices `#2DA5F3`; gray borders `#E4E7E9`; and the Active Filters background `#F2F4F5`.

Render category radios, synchronized dual-handle price range and Min/Max inputs, exact price-preset labels, brand checkboxes, selectable popular-tag chips, the local search control, Sort by dropdown, applied-filter chips, dynamic result count, product grid, promotional sidebar banner, circular pagination, and shared chrome. Bind categories, brands, tags, products, prices, counts, ratings, badges, and filter state to API data; visible Figma examples are not defaults.

Each product card shows a coherent supplied image or neutral accessible fallback, full accessible product name with visual truncation when needed, rating stars and count, price, optional comparison price, and optional badge. Show up to six consecutive numbered pages around the current page, with previous/next controls and disabled boundary states. Hide pagination for zero matches and allow one page indicator for a single page.

Keep product-card navigation, wishlist, compare, quick view, banner Add to Cart, and banner View Details visibly present where the design requires them but disabled with a concise scope explanation unless an already implemented owning use case provides the behavior. Do not invent a route, modal, or mutation. Do not add a rating selector; only display a removable `5 Star Rating` chip when restored from `rating=5` in the URL.

Add token-consistent loading, empty, invalid-query, retry, unavailable-image, and service-error states required by the UC. These are functional state supplements, not a new responsive design. The frontend implementation must complete the parent workflow's runtime visual gate with 100% visible-node structural coverage and deterministic perceptual similarity of at least 0.90. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect `ShopPage` and the shared header search to both public catalog endpoints and implement URL-restorable browsing.

Use the existing API client and typed models. Maintain separate draft controls and applied query state. Applied state includes `q`, category, distinct brand/tag selections, price bounds, optional `rating=5`, sort, and page. On page entry, parse the supported URL query strictly, fetch `GET /api/v1/catalog/filters`, and fetch `GET /api/v1/products` for the accepted state. Consume each normalized response from `response.data.data` or the equivalent typed client result.

With no query, apply no filters, `popular` sorting, and page 1. Submit local search on Enter or its search icon while preserving other criteria. Shared-header search navigates to `/shop?q=<encoded phrase>` with other filters cleared, default sort, and page 1. Empty or whitespace-only search removes the search constraint. Category, brand, tag, and sort apply on selection; every search/filter/sort change resets page to 1. Page navigation preserves all other criteria.

Keep slider, Min/Max inputs, and presets as one price range. Use the UC's exact cents mappings. Custom edits replace a preset; blank bounds are unbounded. Apply valid inputs on Enter or when focus leaves the price-input group, and apply slider changes when drag or keyboard adjustment commits. Values outside the live catalog range remain in the query; clamp only the displayed slider handles. Disable the slider when the API range is null or has equal endpoints.

Derive removable chips from applied state. Removing category, one brand, one tag, the whole price range, search, or rating clears only that criterion. Reset filters clears all search and filters and restores `popular`, page 1, and `/shop`. Serialize repeated brand/tag parameters consistently. Browser Back/Forward, direct entry, and reload restore controls and refetch without creating redundant history entries.

Only the latest applied-state response may update products, counts, or URL. Cancel or logically discard stale requests. When the backend normalizes an out-of-range page, replace the URL page with the returned page without refetching. Preserve intended controls on failure and support manual retry; never turn a failed request into a fabricated empty success result.

## Prompt D: Validation and Error Handling

**Objective:** Complete strict client validation, accessibility, loading behavior, and safe API error handling for `ShopPage`.

Validate typed USD amounts before converting to integer cents. Accept at most two decimal places, allow either blank bound, enforce nonnegative safe values within the documented maximum, and reject minimum greater than maximum. Do not round an invalid precision into a different filter and do not call the product API for invalid draft price input. Show correction feedback adjacent to the range controls.

Treat the backend as authoritative for URL/query shape and catalog slugs. For an invalid direct URL or HTTP 400 response, preserve the requested controls, display `Please correct the highlighted fields.` in the form/results area, and offer `Reset filters` to restore `/shop`; do not silently apply a subset. Map price/search issues near their controls when the client can identify them, and place non-visible-control issues in the form/results area.

While filter options are loading, show a retryable sidebar state and do not fabricate options. While product results are loading, keep filters editable, disable pagination for the pending transition, and show a results-area indicator. For no matches, retain filters, show `No products match your search. Try changing your filters.`, hide pagination, and offer Reset filters. For HTTP 503 show `The product catalog is temporarily unavailable. Please try again later.`; for HTTP 500 show `Unable to complete your request. Please try again later.`; for no HTTP response show `Unable to connect. Please check your connection and try again.`; and for an unexpected envelope show `Unable to load products. Please try again.` Each failure state provides manual retry and does not mislabel stale products as current results.

Announce updated result counts, provide accessible names for search submission, chip removal, both slider handles, pagination, and disabled out-of-scope controls, and retain readable card content when an image fails. Prevent stale or duplicate responses from overwriting the latest state. Do not add validations, endpoints, mutations, or business behavior beyond UC-004.
