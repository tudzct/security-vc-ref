---
artifact_type: coding-prompt
status: Approved
approved_at: 2026-12-06T20:46:21.167+07:00
approved_by: NguyenCaoThiem
uc_id: UC-005
uc_name: View Product Details
source_use_case: docs/01-inception/use-cases/uc-05-view-product-details.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-UC005-MATCHED-LUNA-MEDIUM-REP1.json
experiment_configuration_checksum: sha256:05c0999fef56b11e2b6307ffd2b0fbbd256124e126f5f7be88ffee22759e1fb0
schema_decision_artifact: docs/02-construction/implementation/UC-005/schema.json
schema_decision_status: Approved
figma_source: clicon-v1-2026-09-21 / node 394:8951 / Clicon node 394:8951 / manifest sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd
google_sheets_source: not-applicable
generated_at: 2026-12-06T20:37:07.573+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-06T20:36:06.720+07:00
prompt_generation_started_epoch_ms: 1796564166720
prompt_generation_ended_at: 2026-12-06T20:37:07.573+07:00
prompt_generation_ended_epoch_ms: 1796564227573
prompt_generation_duration_seconds: 60.853
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-005 Coding Prompt - View Product Details

## Generation boundaries

Implement the immutable UC-005 behavior and preserve compatibility with the existing UC-004 product identity and summary-card response. Generate application source only under `finalsource/`. Do not create or run functional tests or test cases. Preserve HTTP statuses, domain payload fields and safe messages; normalize successful responses to `{ success: true, message, data }` and errors to `{ success: false, statusCode, message, timestamp, path }`. Do not add inventory mutation, cart/order/review submission, recommendation algorithms, payment behavior, or unsupported responsive states. Use the Approved schema record at `docs/02-construction/implementation/UC-005/schema.json` for entity and migration changes. Keep telemetry and final source hash in the canonical run record.

## Prompt A: Backend API

**Objective:** Extend the existing NestJS catalog with a public product-detail read endpoint.

Implement `GET /api/v1/products/:slug` in the existing catalog module. Accept only the optional `variant=<UUID>` query parameter. Reject malformed slug/variant values, repeated `variant`, and unknown query parameters with HTTP 400 and the UC safe validation message. No authentication is required.

Resolve only a published product with at least one published variant. Without `variant`, select `defaultVariantId`; with it, require that the published variant belongs to this product. Never silently substitute a product or variant. Return HTTP 200 with the normalized success envelope and this domain payload contract:

- `data.product`: `id`, `slug`, `name`, `brand { slug, name }`, `category { slug, name }`, `currency: "USD"`, `ratingAverage`, `reviewCount`, ordered product `images [{ id, url, alt }]`, `description: string[]`, `features: string[]`, `shippingInformation: [{ label, value }]`, `additionalInformation: [{ label, value }]`, `defaultVariantId`, and ordered `variants`.
- Each variant has `id`, `sku`, `options { color, size, memory, storage }` (each value is a nonempty string or null), `colorHex`, integer-cent `price`, `compareAtPrice`, `availability`, `maxQuantity`, ordered `images`, and `specifications [{ label, value }]`.
- Top-level `selectedVariantId` identifies the chosen variant. `recommendations` contains `related`, `accessories`, `brandProducts`, and `featured` arrays, each 0–3 published products in configured order using the exact UC-004 card-summary fields.

Preserve UC-004 identity/rating and make its card price, comparison price and image agree with this endpoint's default variant and first effective image. Product-level images are used when the selected variant has no images. Keep all currency values in integer USD cents. Enforce `compareAtPrice` null or greater than `price`; availability is `IN_STOCK` or `OUT_OF_STOCK`; `maxQuantity` is 1–99 in stock and 0 otherwise. Rating is null only when there are no reviews. A malformed selected ID returns HTTP 400; missing/unpublished product returns 404; a valid but unavailable/nonmember variant returns 404; catalog service outage returns 503; unexpected failure returns 500. Use the exact safe messages in the UC and let the global filter produce the centralized error envelope. Preserve validation field errors only if the existing global envelope supports them; do not expose internal details.

Use the approved schema record only after it is Approved. A product with a missing default variant is invalid catalog data; do not fabricate a response variant. Recommendation lookup failure must not hide a successfully loaded product when the UC classifies recommendations as optional. Do not mutate stock, create cart/order/review data, or introduce a recommendation algorithm.

## Prompt B: Frontend UI

**Objective:** Build `ProductDetailPage` at `/products/:slug` in React, TypeScript, and Tailwind from the frozen design snapshot.

- Use Case: UC-005 - View Product Details
- Component: `ProductDetailPage`
- Figma: dataset `clicon-v1-2026-09-21`, node `394:8951`, frame `Clicon node 394:8951`, manifest SHA-256 `b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd`
- Required visible content: shared Clicon header/footer and breadcrumb; two-column gallery/details area; product rating/title/SKU/availability/brand/category; selected price, optional compare-at price and derived discount; color swatches and applicable Size/Memory/Storage controls; local quantity; description and information tabs; visible disabled integration actions; payment/assurance artwork as visual content only; configured Related Product, Product Accessories, brand-product and Featured Products groups.

Reconstruct every visible node, asset and group from the local complete dataset, preserving desktop frame hierarchy, Public Sans, orange `#FA8232`, blue `#2DA5F3` and light borders `#E4E7E9`. Keep `ADD TO CARD`, Buy Now, wishlist, comparison and external social controls visible but disabled with scope explanations until their owning UCs are integrated. Review remains disabled with a scope explanation while its aggregate rating summary remains visible. Use actual catalog values, not sample MacBook content or inconsistent source discount values. The unseen Additional information and Specification panels use the UC-defined simple label/value layout; record that supplement in run evidence. Do not infer a mobile layout. Meet 100% visible-node structural coverage and deterministic screenshot similarity `>= 0.90`; retain screenshot evidence only when referenced by canonical metrics or a repair.

## Prompt C: Frontend Logic and API Integration

**Objective:** Load product detail and implement the documented local configuration, navigation, and copy flows.

Use the existing API client. On `/products/:slug` entry or slug change, request `GET /api/v1/products/:slug` with the optional URL variant. Track product, option values, selected variant or no valid selection, active gallery image, active information tab, local quantity, loading, request error, and copy feedback. Only the latest request may update the screen; clear the previous product while another slug loads. Initialize from the server-selected variant, first effective image, Description tab, and permitted quantity.

Derive option values from returned variants. Preserve other option selections when one changes. On an exact matching combination, update dependent fields and replace the `variant` query in the URL without refetching identical data; reset image to first and quantity to 1 if purchasable or 0 if out of stock. For no match, show the documented unavailable-combination message, remove the variant query, retain editable options and product-level content, clear stale variant price/SKU/stock/quantity, and disable copy and purchase-related actions. Direct/reload URLs are validated by the API. Browser history restores a matching loaded variant or fetches when needed.

Gallery thumbnails select images; arrows move one image without wrapping and disable at boundaries; hide arrows for one image. Tabs show Description, Additional information, and Specification data; Review remains reserved. Quantity is local only, integral, bounded by `maxQuantity`, starts at 1 in stock and 0 out of stock, and never changes unit price or inventory. Related groups navigate to their product slugs. Breadcrumb goes to `/shop`, category to `/shop?category=<categorySlug>`, and browser Back preserves the prior UC-004 query/page. Copy the absolute current-application URL `/products/:slug?variant=<selectedVariantId>` only for a valid selection; never include quantity or old Shop filters. Do not add external sharing behavior.

## Prompt D: Validation and Error Handling

**Objective:** Keep loading, invalid, unavailable, empty and failure states distinct and actionable.

- Loading: prevent stale responses from replacing a newer route; show a loading state and remove old product content when the slug changes.
- Invalid/missing product: HTTP 404 shows `This product is not available.` with a reachable `Back to shop` link to `/shop`.
- Invalid variant format: HTTP 400; unavailable/nonmember variant: HTTP 404. Offer `View default configuration` only by explicit user action; remove the query and load the default then.
- Invalid option combination: show `This configuration is not available. Choose another option.` without stale variant-specific values.
- Catalog outage: show the UC 503 safe message and retry current URL. Unexpected API failure: show `Unable to complete your request. Please try again later.`. No response: show `Unable to connect. Please check your connection and try again.` with manual retry. Malformed detail data: show `Unable to load product details. Please try again.` and no fabricated price/availability.
- Empty gallery: use a neutral accessible placeholder with meaningful alt text; failed image keeps product information readable. Empty additional-information/specification panels use `No additional information available.` / `No specifications available.`; no-review summary says `No reviews yet.`; omit empty recommendation groups.
- Out of stock: keep detail viewable, set quantity to zero, disable quantity controls and purchase-related actions.
- Clipboard success shows `Product link copied.` only after success; failure exposes a selectable URL and `Copy this product link manually.` without false success.

Validate only UC-defined slug/query/input rules. Do not send a request for invalid client input, invent business behavior, or create/run tests.
