---
artifact_type: coding-prompt
status: Approved
approved_at: 2026-12-06T19:10:53.757628+07:00
approved_by: researcher
uc_id: UC-004
uc_name: Browse, Search and Filter Products
source_use_case: docs/01-inception/use-cases/uc-04-browse-search-filter-products.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-UC004-MATCHED-LUNA-MEDIUM-REP1.json
experiment_configuration_checksum: sha256:3db6a9f4a81394b056b92c1ee8e977502c05cb9a5abefe56155e8c7700273fe7
schema_artifact: docs/02-construction/implementation/UC-004/schema.json
schema_status: Approved
generated_at: 2026-12-06T19:06:45+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-06T19:06:45.729+07:00
prompt_generation_started_epoch_ms: 1796558805730
prompt_generation_ended_at: 2026-12-06T19:08:05.630+07:00
prompt_generation_ended_epoch_ms: 1796558885630
prompt_generation_duration_seconds: 79.9
figma_source: dataset=clicon-v1-2026-09-21; frame=Clicon node 391:4117; node=391:4117; manifest_checksum=sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-004 Coding Prompt - Browse, Search and Filter Products

## Generation boundaries

Extend the existing Clicon baseline; do not recreate its application shell, router, API client, response handling, or platform configuration. Generate UC-specific source only under `finalsource/`. Preserve the immutable UC behavior, HTTP statuses, business fields and safe messages, and apply the project response normalization: successful domain payloads go inside `{ success: true, message, data }`; errors use `{ success: false, statusCode, message, timestamp, path }` with no internal details. Use the frozen Figma snapshot referenced below as the complete desktop visual contract. Keep any Figma-only controls visual-only when their behavior belongs to another use case. Capture generation/repair telemetry and the final source hash through the parent workflow. Do not create or run functional tests or test cases.

## Prompt A: Backend API

**Objective:** Implement the public catalog filter-options and product-query APIs in the existing NestJS application. Reuse its validation, TypeORM/MySQL configuration, global response interceptor and exception filter. Extend the existing AppModule. Do not add dependencies or unrelated behavior.

Both endpoints are public GET operations and require no account or session:

1. `GET /api/v1/catalog/filters` accepts no query parameters and returns all available category, brand and tag options in display order plus `{ currency: "USD", categories, brands, tags, priceRange }`. `priceRange` is the current minimum and maximum published selling price in integer cents, or `null` when there are no published products. Options are independent of the active product query.
2. `GET /api/v1/products` returns the selected page of published products and pagination metadata. It supports `q`, one `category`, repeated `brand` and `tag`, `minPrice`, `maxPrice`, optional literal `rating=5`, `sort`, and `page`. Defaults are no filters, `sort=popular`, `page=1`; page size is fixed at 24 and `pageSize` is not an accepted request parameter.

Validate query names and shapes strictly. Reject unknown parameters, empty slugs, malformed values, repeated scalar parameters, and unknown category/brand/tag slugs with HTTP 400 and safe message `Please correct the highlighted fields.` Trim `q`, then limit it to 100 Unicode code points and match the complete phrase case-insensitively as a substring of product name or SKU. Collapse duplicate brand/tag slugs before applying the 20-distinct-value limit. Match multiple brands with OR, multiple tags with OR, and different filter groups with AND. Category matches only the selected category, without descendants. Inclusive price bounds are nonnegative safe integers no greater than 100,000,000 cents, with minimum not above maximum. A blank bound is unbounded. `rating` accepts only integer 5 and matches an unrounded average of exactly 5 with at least one review.

Map price controls to integer USD cents without rounding input beyond two decimal places. Presets map as follows: All Price omits both bounds; Under $20 sets `maxPrice=1999`; $25–$100 sets `minPrice=2500&maxPrice=10000`; $100–$300 sets `10000–30000`; $300–$500 sets `30000–50000`; $500–$1,000 sets `50000–100000`; $1,000–$10,000 sets `100000–1000000`. Presets are alternatives, not disjoint ranges. Typed/query ranges within validation limits remain valid outside the current catalog range.

Sort by popularity score descending (`popular`), current price ascending (`price_asc`), current price descending (`price_desc`), or publication time descending (`newest`); break ties by product ID ascending. Keep ordering deterministic. Return up to 24 items, count all matches before pagination, and calculate `totalPages = ceil(totalItems / 24)`. When a requested valid page exceeds the last page, return the last page and its actual page number; with no matches return page 1, `totalPages: 0`, and an empty `items` array. No match is HTTP 200.

Expose only published products; out-of-stock published products may still appear. Return coherent catalog data whose image, name, price, rating, review count and badge belong to the same product. Preserve UUID IDs, slugs, required card fields, integer-cent prices, nullable `compareAtPrice` only when it exceeds `price`, nullable badge, rating average from 0 to 5 (or null at zero reviews), and nonnegative review count. Internal SKU, publication state, relations, publication time and popularity score need not be returned. Do not mutate accounts, inventory, orders, carts or wishlists.

Successful filter response has HTTP 200 and message `Catalog filters retrieved.`; successful product response has HTTP 200 and message `Products retrieved.` Place the corresponding UC domain object inside the normalized `data` property. For known catalog-service unavailability, return HTTP 503 and message `The product catalog is temporarily unavailable. Please try again later.` For unexpected failure, return HTTP 500 and message `Unable to complete your request. Please try again later.` Let the existing centralized filter set UTC `timestamp` and pathname-only `path`; do not bypass the shared envelope or expose internals.

The baseline has no catalog persistence feature. Derive a self-contained schema proposal from this UC and the repository database policy. Record the proposal in the established schema artifact and wait for researcher approval before entity or migration edits. Reuse existing project models if present; keep seed/catalog values coherent and popularity values consistent rather than random.

## Prompt B: Frontend UI

**Objective:** Build `ShopPage` at `/shop` in the existing React, TypeScript and Tailwind application using the complete frozen desktop frame.

- Use Case: UC-004 — Browse, Search and Filter Products
- Component: `ShopPage` with focused feature components as needed
- Technologies: Existing React/Vite/TypeScript/Tailwind stack
- Target: Figma frame `Clicon node 391:4117`, desktop 1920 × 3084
- Frozen design: `clicon-v1-2026-09-21`, node `391:4117`, manifest checksum `sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd`; local snapshot `resource/figma-design-dataset/clicon-v1-2026-09-21/nodes/391-4117`
- Main elements: shared Clicon header/footer and breadcrumb; filter sidebar; local search and Sort by; Active Filters; matching-result count; four-column product grid; pagination

Reconstruct every visible node, group, asset and hierarchy from the local snapshot. Match the 1320 px content width, 312 px sidebar, 24 px gap, 984 px results region, four 234 px cards with 16 px gaps, Public Sans, orange active controls `#FA8232`, blue prices `#2DA5F3`, gray borders `#E4E7E9`, and light-gray Active Filters background `#F2F4F5`. Reuse the existing shell. Render real catalog values; example selected chips, result count, page buttons and product text are not defaults. Preserve source wording for the category labels, including `Watchs & Accessories` and `Warable Technology`. Use data-backed brand and tag options. The shown selected Graphics Card tag and checked brands do not imply initial selections.

Cards show actual product image, accessible product name with visual truncation as needed, price, optional comparison price, rating/count, and optional badge. A missing image uses a neutral placeholder with alternative text. Show up to six consecutive page buttons around the current page, shifting at boundaries; disable Previous/Next at their boundaries, hide pagination for zero results, and allow one page indicator for a single page. Implement loading, empty, invalid-query, unavailable-image and service-error states in the existing visual language.

Preserve visual placement for banner Add to Cart, banner View Details and product-detail/card navigation when they appear in the frame. In this isolated UC build, keep those out-of-scope actions visibly unavailable with a scope explanation; do not add cart, quick-view or product-detail behavior. This UC specifies desktop behavior; do not infer a responsive design that the dataset does not capture. No detailed UI mapping artifact is required absent an inference or mismatch. The FE implementation must meet the parent skill's runtime visual gate: 100% visible-node coverage and at least 0.90 deterministic perceptual similarity.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect `ShopPage` to both public catalog APIs through the existing Axios client and represent URL state faithfully.

On `/shop` entry, parse supported query parameters, fetch filter options and query products. With no query use no filters, Most Popular, and page 1. Keep draft search text separate from applied query state. Local search submits on Enter or its search icon and preserves current filters. Shared-header search navigates to `/shop?q=<encoded phrase>`, clears other filters, and uses default sorting/page. Empty or whitespace-only search removes the search constraint. Category, brand, tag and sort changes apply on selection; all applied search/filter/sort changes reset page to 1. A sort change resets page; changing page preserves all other criteria.

Use radio behavior for category and price presets, checkboxes for brands, toggle behavior for tags, and synchronized slider/Min price/Max price controls. At most one category can be selected. Price presets update both bounds; custom edits replace preset selection. Empty bounds are unbounded and All Price clears both. Apply typed prices on Enter or when focus leaves the price-input group if both values are valid. Apply the slider when dragging finishes or a keyboard adjustment is committed. A blank price bound stays blank. Do not add a rating selector; support `rating=5` from a shared URL and display its removable chip.

Combine category, price, rating, search and each filter group according to Prompt A. Derive chips from applied state. Removing category clears only category; removing one brand/tag clears only that item; removing price clears both bounds; removing search clears the phrase; removing rating clears it. Reset filters clears search, category, brands, tags, price and rating and restores default sort/page. Keep controls synchronized with applied values.

Serialize the same parameter names and representations to `/shop` and `GET /api/v1/products`; serialize repeated brand/tag parameters consistently. Update the URL after applying state. Browser Back/Forward, direct URL entry and reload restore applied state and fetch matching results without treating unsubmitted draft text as applied. When the API returns a corrected page, replace the URL page from returned metadata without a redundant request. Only the response for the latest applied state may update products, count or URL; stale responses must not overwrite it. Consume the normalized API envelope and read the product list and pagination from its `data` payload (or the equivalent typed API-client result).

Keep filter options independent of the current query. Preserve valid custom price criteria outside the available catalog range; constrain only the slider handles to its available range without rewriting the query. Disable the slider if the range is null or has equal endpoints. Keep all available filter options even when the selected combination has zero matches. Announce updated result counts and provide accessible names for chip removal, slider handles, search submission and page controls.

## Prompt D: Validation and Error Handling

**Objective:** Keep invalid criteria unapplied, distinguish empty success from failures, and provide actionable feedback.

- Validate currency text before converting it to cents. Reject more than two decimal places rather than rounding; show correction feedback near the range controls. Reject negative or malformed prices and minimum greater than maximum without applying the proposal.
- The backend remains authoritative for slug validity, query names, repeated scalar parameters, limits, defaults and query shape. HTTP 400 uses the safe message `Please correct the highlighted fields.` Show validation feedback near the implicated control when known; otherwise show it in the filter/results area. For an invalid direct URL, show `Reset filters`, which restores `/shop`; do not silently drop part of an invalid request.
- A successful empty response retains applied filters, shows `No products match your search. Try changing your filters.`, hides pagination and provides `Reset filters`. Do not confuse this state with a failed request.
- When filter-options loading fails, show a retry state before interactive browsing and do not fabricate options. When a product query fails, preserve the requested controls and show retry feedback in the results area. Previously displayed products may remain only when clearly labelled as previous results; never show their count as the failed query's result count. On no HTTP response show `Unable to connect. Please check your connection and try again.` with manual retry. An unexpected response shape shows `Unable to load products. Please try again.` and must not create fabricated success data.
- Disable pagination while its next result is pending; filters remain editable. Keep optional actions from other use cases visibly unavailable. Never report a successful mutation from this read-only flow.
- Preserve safe messages and HTTP statuses from Prompt A through the shared error envelope; do not expose internal details or treat errors as empty results.
