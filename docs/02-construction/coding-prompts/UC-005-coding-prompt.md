---
artifact_type: coding-prompt
status: Approved
uc_id: UC-005
uc_name: View Product Details
source_use_case: docs/01-inception/use-cases/uc-05-view-product-details.md
experiment_configuration_artifact: docs/05-experiments/configurations/CONFIG-UC005-20261112-001.json
experiment_configuration_checksum: sha256:783baf4fc6b859a8e33ba966677353e48efb8a4cfb56b21958e69b40b1cb2541
generated_at: 2026-11-12T15:35:27.155+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-11-12T15:35:27.155+07:00
prompt_generation_started_epoch_ms: 1794472527156
prompt_generation_ended_at: 2026-11-12T15:37:21.693+07:00
prompt_generation_ended_epoch_ms: 1794472641694
prompt_generation_duration_seconds: 114.538
figma_source: dataset clicon-v1-2026-09-21; frame Clicon node 394:8951; node 394:8951; manifest sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638
google_sheets_source: not-applicable to functional source generation
schema_artifact: docs/02-construction/implementation/UC-005/schema.json
schema_status: Approved
approved_at: 2026-11-12T15:38:41.3028644+07:00
approved_by: TungLamLuu
approval_source: researcher confirmation in Codex chat
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-005 Coding Prompt - View Product Details

## Generation boundaries

Implement only the approved immutable UC-005 behavior using the existing Clicon source under `finalsource/`, the approved UC-004 catalog identity, the project rules, the referenced schema decision, and the frozen Figma dataset. Generate source only under `finalsource/`. Do not create or run functional tests or test cases. Preserve the UC's HTTP statuses, business fields, exact safe messages, read-only behavior, and integration boundaries. Do not implement cart, Buy Now, wishlist, comparison, review authoring/reading, inventory mutation, ordering, external social sharing, a recommendation algorithm, a zoom modal, or a mobile design that the sources do not define.

Use the existing React 18 / TypeScript / Vite 8 / Tailwind / React Router 7 / Axios frontend and NestJS 11 / TypeScript / TypeORM 0.3 / MySQL / class-validator / Swagger backend. Reuse the existing global success interceptor and centralized error filter. Keep `TypeORM synchronize` disabled. Do not change entities or migrations until `docs/02-construction/implementation/UC-005/schema.json` is explicitly Approved, then implement exactly that approved contract. The parent workflow owns first-pass telemetry, bounded non-security repair, Docker Compose runtime inspection, and final source hashing.

Apply the project-wide response normalization: service/controller code returns the safe message plus domain data for the global interceptor to emit `{ success: true, message, data }`. Throw typed Nest/domain HTTP errors so the centralized filter emits `{ success: false, statusCode, code, message, timestamp, path }`, plus field `errors` only for validation. Do not manually construct competing envelopes.

## Prompt A: Backend API

**Objective:** Extend the existing catalog module with the public, read-only product-detail endpoint and the approved persisted detail model.

Create `GET /api/v1/products/:slug` in the existing catalog controller and service. It is public and requires no login session. Keep `/api` as the application prefix and `/v1` as the controller prefix already established by the source.

**Request format**

- Path `slug`: lowercase alphanumeric words separated by single hyphens, 1–160 characters.
- Optional query `variant`: one UUID identifying a published variant belonging to the requested product.
- No body.
- Reject unknown query parameters, repeated `variant`, an empty value, or a malformed UUID as HTTP 400 `VALIDATION_ERROR` with `Please correct the highlighted fields.`. Map validation details only to `slug` or `variant` message arrays.

Add focused path/query DTOs with class-validator-compatible runtime validation and Swagger metadata. Preserve the existing global ValidationPipe behavior; do not accept erased interfaces as request validation. Controllers only bind inputs and call the service.

**Persistence and service flow**

After schema approval, implement `CatalogProductVariantEntity`, `CatalogProductImageEntity`, `CatalogVariantImageEntity`, and `CatalogProductAssociationEntity`, extend `CatalogProductEntity`, register them in the catalog module, and add the approved migration `1794412800000-extend-catalog-product-details.ts` to the database configuration.

In `CatalogService`, resolve exactly one product by exact slug with `publicationStatus = PUBLISHED`. Load brand, category, ordered product images, all published variants in deterministic order, ordered variant images, and configured association groups. A product with no published variant or an invalid/unpublished default is not publicly available. When `variant` is absent, select `defaultVariantId`. When supplied, select only that published variant when its `productId` equals the requested product ID. Never silently substitute another product or variant.

Preserve UC-004 summary/detail agreement: for the same catalog state, the product's default detail must use the same identity, effective first image, price, comparison price, currency, and rating summary as the existing UC-004 card. Keep the existing browse response shape unchanged. Convert database DECIMAL USD values to safe integer cents without floating-point money arithmetic.

Return association groups `related`, `accessories`, `brandProducts`, and `featured`. Read only configured associations, omit missing/unpublished/unavailable targets, exclude the current product, keep configured order, and cap each group at three. Every item uses the exact existing UC-004 `CatalogProduct` card shape. Do not infer recommendations.

Validate JSON-backed descriptive arrays and label/value rows before response mapping. Invalid persisted shape is an unexpected server failure; do not fabricate content. Product/variant image arrays preserve database order. Nonempty selected-variant images replace product images; an empty variant image array means the frontend uses product images.

**Domain success payload and exact message**

Return HTTP 200 with message `Product details retrieved.` and this domain shape under `data`:

```ts
{
  product: {
    id: string; slug: string; name: string;
    brand: { slug: string; name: string };
    category: { slug: string; name: string };
    currency: 'USD'; ratingAverage: number | null; reviewCount: number;
    images: Array<{ id: string; url: string; alt: string }>;
    description: string[]; features: string[];
    shippingInformation: Array<{ label: string; value: string }>;
    additionalInformation: Array<{ label: string; value: string }>;
    defaultVariantId: string;
    variants: Array<{
      id: string; sku: string;
      options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
      colorHex: string | null; price: number; compareAtPrice: number | null;
      availability: 'IN_STOCK' | 'OUT_OF_STOCK'; maxQuantity: number;
      images: Array<{ id: string; url: string; alt: string }>;
      specifications: Array<{ label: string; value: string }>;
    }>;
  };
  selectedVariantId: string;
  recommendations: {
    related: CatalogProduct[]; accessories: CatalogProduct[];
    brandProducts: CatalogProduct[]; featured: CatalogProduct[];
  };
}
```

All shown keys are required. Variants are nonempty. Product and variant IDs are UUIDs. Option keys always exist and values are nonempty display strings or `null`. `colorHex` is `#RRGGBB` or `null`. Prices are nonnegative integer cents; `compareAtPrice` is null or greater than price. Rating is null only when `reviewCount` is zero. `maxQuantity` is 1–99 for `IN_STOCK` and 0 for `OUT_OF_STOCK`. Content arrays may be empty. Image IDs are unique within their own gallery.

**Error handling**

- Unknown, removed, unpublished, or structurally unavailable product: HTTP 404, code `PRODUCT_NOT_FOUND`, message `This product is not available.`
- Well-formed variant UUID that is missing, unpublished, or does not belong to this product: HTTP 404, code `VARIANT_NOT_FOUND`, message `This product configuration is not available.`
- Invalid path/query shape: HTTP 400, code `VALIDATION_ERROR`, message `Please correct the highlighted fields.`
- Known catalog database/service unavailability, including query failures: HTTP 503, code `CATALOG_UNAVAILABLE`, message `The product catalog is temporarily unavailable. Please try again later.`
- Unexpected failure: HTTP 500, code `INTERNAL_ERROR`, message `Unable to complete your request. Please try again later.`

The centralized error response uses the actual pathname without the query string and a UTC timestamp. Keep query/database errors out of the response. Add accurate Swagger operation and status documentation. This endpoint performs no write, transaction, inventory reservation, cart mutation, or review operation.

## Prompt B: Frontend UI

**Objective:** Build the complete UC-005 product-detail page from the frozen desktop frame while attaching behavior only where the UC defines it.

- Use case: `UC-005 - View Product Details`
- Main page: `ProductDetailPage`
- Route: `/products/:slug` with optional `?variant=<variantId>`
- Technologies: React 18, TypeScript, Tailwind CSS 3, React Router 7
- Frozen design: dataset `clicon-v1-2026-09-21`, node `394:8951`, frame `Clicon node 394:8951`, natural size 1920 × 2434
- Manifest checksum: `sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638`
- Snapshot directory: `resource/figma-design-dataset/clicon-v1-2026-09-21/nodes/394-8951`
- Detailed reconstruction record: `docs/02-construction/implementation/UC-005/ui-mapping-decision.md`

Use only the frozen local snapshot and its assets. Reconstruct every visible node/group in the desktop frame: shared Clicon top strip, header/search/action icons, category/navigation bar, phone area, breadcrumb, two-column gallery/details region, rating row, title, SKU/availability/brand/category metadata, current and crossed-out prices, percentage badge, color/size/memory/storage controls, quantity stepper, primary action row, wishlist/compare row, product-link controls, assurance/payment-logo panel, four-tab information panel, four product-link groups, and complete shared footer. Reuse the existing `AppShell`, Clicon header/footer, catalog card language, and project assets where they match.

Preserve Public Sans, the 1320px desktop content width, white surfaces, orange `#FA8232` actions and active details, blue `#2DA5F3` prices, `#E4E7E9` borders, neutral gray typography, spacing, hierarchy, icons, gallery proportions, thumbnail treatment, section headings, and footer. The frozen frame is the complete visual contract; achieve 100% visible-node structural coverage and a deterministic screenshot similarity of at least 0.90 during the later runtime gate.

Make the UC-owned controls functional:

- Breadcrumb Shop link, category link, gallery thumbnails/arrows, option controls, quantity stepper, Description/Additional information/Specification tabs, copy-link control, retry/recovery actions, and related-product cards.
- The initially active tab is Description. Render its description, Feature list, and Shipping Information in the observed three-column panel. Render Additional information and Specification with the same panel vocabulary and their payload label/value rows.
- Keep Review visible but disabled with a concise scope explanation while retaining the aggregate rating summary.
- Related Product, Product Accessories, the actual-brand product group, and Featured Products show zero to three supplied UC-004-style cards and navigate to their detail route. Omit empty groups; do not fill them with unrelated products.

Keep visible but disabled with scope explanations: Add to Cart (preserve the source label/placement), Buy Now, Add to Wishlist, Add to Compare, and external social icons. Payment logos and assurance text are visual content only and trigger no payment behavior. Do not report a false success.

Use coherent API data rather than the frame's inconsistent MacBook sample strings. Derive the whole-number discount as `floor(100 * (compareAtPrice - price) / compareAtPrice)` only when comparison price is greater and the result is positive. Currency is USD. Never show stale variant-specific fields for an unavailable combination. Provide neutral image placeholders with meaningful alternative text without hiding readable product information.

Do not invent a zoom modal, review form, purchase success, external navigation, or mobile design. Preserve usability and accessibility at the target desktop viewport: semantic buttons/links, visible focus, labels for selects and swatches, color names not color alone, accurate disabled states, live feedback, and descriptive image alt text.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect `ProductDetailPage` to the public detail API and implement the successful read-only flow.

Extend the existing typed catalog API service with `fetchProductDetail(slug, variant?, signal)` calling `GET /v1/products/:slug`. Consume the normalized success envelope and return `response.data.data` only after validating the required outer/domain shape. Reuse the existing Axios client and safe error-mapping conventions; add detail-specific error kinds/codes without weakening UC-004 behavior.

Add the `/products/:slug` route inside the existing shell. Make the UC-004 `ProductCard` image and title/detail area navigate to `/products/:slug` while preserving the current `/shop` query string in browser history. Do not change UC-004 filtering, pagination, or response contracts.

State must cover: loaded product/recommendations, selected option values, selected variant ID or no valid selection, active effective image, active information tab, local quantity, request/loading/error/retry state, copy feedback, and a monotonically increasing request identity or abort controller.

On initial route entry, reload, slug change, direct variant URL, or browser history change:

1. Validate the client-visible route/query shape without replacing backend authority.
2. Fetch the current slug and optional variant; abort the previous request and allow only the latest request to commit state.
3. On success initialize the selected options from `selectedVariantId`, the first effective image, Description tab, and quantity 1 for in-stock or 0 for out-of-stock.
4. Clear old product content while loading a different slug so it cannot appear under the new URL.

Derive option groups and ordered values from returned published variants. Hide a dimension with no applicable values; show its single value selected when present. Preserve other current option values when one changes. Resolve the complete combination against the in-memory variant list:

- Valid combination: set that variant; update SKU, price, comparison price, availability, maxQuantity, specifications, effective gallery, and URL `variant`; reset image to the first effective image and quantity to 1 or 0. A local selection of an already loaded variant does not refetch identical data.
- No matching combination: clear the actionable selected variant, remove the variant query, show `This configuration is not available. Choose another option.`, retain editable controls and product-level content, use product-level images if present, and hide/disable stale price/SKU/stock/copy/purchase state.

Gallery thumbnails select their image and active border. Previous/next moves one position without wrapping, disables at boundaries, and stays hidden when fewer than two images exist. Quantity changes by one only within 1..`maxQuantity`; out-of-stock uses 0 and disables both controls. Quantity never changes unit price, calls an API, or persists.

Copy only the absolute current application URL `/products/:slug?variant=<selectedVariantId>` for a valid selection, excluding quantity and prior shop filters. After successful clipboard resolution show `Product link copied.`. On failure show the selectable URL and `Copy this product link manually.`. Disable copy when no valid variant exists.

Recommendation cards navigate within the detail route and reset product-specific image, quantity, tab, and feedback state. The Shop breadcrumb goes to `/shop`; category goes to `/shop?category=<categorySlug>`. Use normal browser history so Back restores the prior Shop query/page or prior detail URL.

## Prompt D: Validation and Error Handling

**Objective:** Complete route/query validation, request sequencing, loading, empty/error states, recovery, and safe feedback without introducing new behavior.

Client validation may enforce only the immutable UC shape:

- Slug is 1–160 lowercase alphanumeric hyphen-separated words.
- Query allows at most one nonempty UUID `variant` and no unknown keys.
- Quantity is an integer within the selected variant's documented bounds.
- Option values must come from the returned variant set.

Do not call the API for a malformed client URL. Display the same validation-safe feedback and offer `View default configuration` when the variant input is the problem. Backend remains authoritative for product publication and variant membership.

Implement distinct states and exact recovery behavior:

- Initial/different-product loading: show a token-consistent detail skeleton or loading region, disable dependent controls, and do not show stale product content.
- HTTP 404 `PRODUCT_NOT_FOUND`: show `This product is not available.` with `Back to shop` linking to `/shop`.
- HTTP 400 `VALIDATION_ERROR` or HTTP 404 `VARIANT_NOT_FOUND`: show the server's safe message with `View default configuration`; only that explicit action removes `variant` and loads the default.
- Unavailable local option combination: show `This configuration is not available. Choose another option.` in the detail region and keep controls editable.
- HTTP 503 `CATALOG_UNAVAILABLE`: show `The product catalog is temporarily unavailable. Please try again later.` and Retry the current URL.
- HTTP 500 or unexpected server failure: show `Unable to complete your request. Please try again later.` and Retry.
- No HTTP response: show `Unable to connect. Please check your connection and try again.` and Retry.
- Malformed success payload: show `Unable to load product details. Please try again.`; never fabricate price, availability, or a variant.
- Missing/failed image: show a neutral placeholder with meaningful alt text.
- Empty description/additional/specification content: show the UC's relevant empty message (`No additional information available.` or `No specifications available.`); zero reviews shows `No reviews yet.`.

Abort/cancel errors are not user-facing failures. Earlier responses must never overwrite a newer slug/variant request. Retry uses the current URL and cannot submit duplicate concurrent requests. Use accessible status/live regions for loading, copy result, configuration feedback, and errors. Do not expose stack traces, database errors, internal exception details, or fabricated field errors.
