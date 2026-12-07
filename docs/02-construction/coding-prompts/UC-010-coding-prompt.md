---
artifact_type: coding-prompt
status: Approved
uc_id: UC-010
uc_name: Compare Products
source_use_case: docs/01-inception/use-cases/uc-10-compare-products.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-CG-NGUYENCAOTHIEM-LUNA-HIGH-MATCHED-REP1-UC010.json
experiment_configuration_checksum: sha256:3c53c0af74994165cdf209d9a586fa56b1fa0d4bb684c21d49d1a9bbfd13cd26
schema_artifact: docs/02-construction/implementation/UC-010/schema.json
generated_at: 2026-12-07T10:54:53.946+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-07T10:53:53.464+07:00
prompt_generation_started_epoch_ms: 1796615633464
prompt_generation_ended_at: 2026-12-07T10:54:53.946+07:00
prompt_generation_ended_epoch_ms: 1796615693946
prompt_generation_duration_seconds: 60.482
figma_source: dataset=clicon-v1-2026-09-21; frame=Clicon node 493:14714; node=493:14714; manifest_checksum=sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-010 Coding Prompt - Compare Products

## Generation boundaries

Implement only the behavior specified by the immutable Clicon use case, its Project-Specific Implementation Context, the approved project rules, and the frozen Figma dataset recorded above. Generate source code only under `finalsource/`. Do not create or run functional tests or test cases. Preserve the UC's HTTP statuses, business fields, ordering, limits, persistence, and safe messages. Normalize successful API responses to `{ success: true, message, data }`; normalize errors to `{ success: false, statusCode, message, timestamp, path }`, retaining the UC status and safe message and omitting internal details. Capture generation and repair telemetry and the final source hash through the parent workflow.

## Prompt A: Backend API

**Objective:** Implement browser-scoped product comparison membership and its current catalog projection.

Implement these public endpoints in the existing NestJS API:

- `GET /api/v1/comparison`
- `PUT /api/v1/comparison/items/:variantId`
- `DELETE /api/v1/comparison/items/:variantId`

The browser comparison is available without login and is independent of customer accounts, carts, wishlists, and orders. Resolve the collection from the established browser context; never accept an account/list identifier or client-supplied product attributes, price, or stock. GET and mutation requests have no body or query parameters; reject supplied request data. PUT and DELETE require a UUID `variantId`.

Implement ordered membership with a maximum of three distinct variants, seven-day expiry extended only after successful PUT/DELETE, idempotent include/remove semantics, and concurrency-safe mutations that preserve unrelated entries and enforce the limit. Duplicate PUT preserves position and succeeds even at capacity; DELETE of an absent ID succeeds. New PUT validates that the product and variant are published; published out-of-stock variants may be included. Missing or unpublished previously selected variants remain removable and are projected as `UNAVAILABLE` with retained identity/options/image and null current catalog attributes. Empty GET succeeds without requiring a catalog read.

For readable published entries, project current coherent catalog values: item identity/options/images from UC-05, current variant price in nonnegative integer USD cents, product rating summary/brand, selected-variant size, and optional structured seller/model/weight fields. Do not alter UC-05's response shape, invent seller management, infer attributes from names/sample design data, convert units, or treat catalog failure as an unavailable item. Missing optional attributes are null; the UI renders unknown values as an em dash. Keep oldest-first order, preserve order on duplicate PUT, and append after remove/re-add.

Return the exact UC domain payloads and messages inside the normalized success envelope. GET returns `{ comparison: { itemCount, items } }`; each item includes all fields defined in the UC, `itemCount` equals the number of unique items (0–3), ratings are product-level, and zero reviews use the `No reviews yet.` display state. PUT returns `{ variantId, included: true, itemCount }` with `Added to comparison.`; DELETE returns `{ variantId, included: false, itemCount }` with `Removed from comparison.`. Preserve HTTP 200 for these successful operations. Keep cart and wishlist endpoints unchanged.

Use the UC's exact status and safe-message contracts for validation (400), missing variant (404), comparison limit (409), catalog/comparison service errors (503), and internal error (500). The centralized filter must produce `{ success: false, statusCode, message, timestamp, path }`, with server UTC timestamp and actual pathname; do not bypass it. Error `code` may remain only if the project's shared error contract already supports it; never expose internal details. Only `VALIDATION_ERROR` may include field errors. Follow current module conventions and `docs/00-context/engineering/DATABASE-SCHEMA.md`; make a self-contained schema proposal in the canonical UC-010 schema artifact and wait for researcher approval before entity/migration edits if the backend workflow requires schema approval. Do not add unrelated APIs, dependencies, or behavior.

## Prompt B: Frontend UI

**Objective:** Build the comparison page and its entry point from UC-010 and the frozen design.

- Use case: UC-010 — Compare Products.
- Page: `ComparePage` at `/compare`, in the existing React 18, TypeScript, Vite, React Router, and project styling conventions.
- Frozen Figma dataset: `clicon-v1-2026-09-21`, node `493:14714`, frame `Clicon node 493:14714`; manifest SHA-256 `b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd`.
- Use the checksum-validated local snapshot only. Reconstruct all visible nodes and hierarchy in the existing application styling system; preserve Public Sans, the bordered comparison matrix, alternating pale-gray rows, orange actions (`#FA8232`), blue prices (`#2DA5F3`), and text-labeled green/red stock states. Follow the target project's existing React/Tailwind setup; do not add or reinstall dependencies to match captured reference code.
- Render the row-label column and only the actual selected configurations, up to three. Keep this row order: Customer feedback, Price, Sold by, Brand, Model, Stock status, Size, Weight. Use semantic row/column headers and keep each value aligned to its configuration when content wraps.
- Include product image/name, selected options beneath the name, individually labeled remove/cart/wishlist controls, and links to `/products/:slug?variant=<variantId>`. Use em dash for missing optional values; distinguish `No reviews yet.` from unavailable ratings. Empty state: `No products to compare.` and `Browse products` to `/shop`. Partial state includes `Add another product to compare.`
- Keep layout within the shared shell and adapt responsively without claiming an uninspected mobile design. For unavailable items disable product, cart, and wishlist actions while retaining remove. For published out-of-stock items disable cart only; wishlist remains usable per UC-09. Use a neutral image placeholder on load failure.
- Reuse existing design tokens, assets, components, routes, and accessible patterns. Do not add sorting, ranking, bulk clear, differences-only filtering, a new picker modal, or a comparison count badge.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect the comparison UI, UC-05 selected-variant control, cart, and wishlist using their existing APIs and independently confirmed state.

- Load and validate `GET /api/v1/comparison` on `/compare` entry and whenever the page is reopened. Load UC-05 comparison membership for the selected exact variant. Load `/api/v1/wishlist` independently before enabling heart mutations.
- Add the UC-05 selected variant with PUT and remove with DELETE. Confirm the response before changing membership, then refresh the complete comparison table. Serialize comparison mutations in the current view and ignore obsolete loads. Capture the clicked `variantId` so a delayed response cannot alter another column's state.
- After a confirmed mutation followed by a failed refresh, retain the confirmed membership, identify the refresh failure, and offer retry. For an uncertain/no-response mutation, reconcile with GET comparison before allowing another comparison mutation; do not announce success from local state.
- Wishlist membership uses the existing UC-09 GET/PUT/DELETE contracts for that exact variant. Wishlist loading/mutation failure must not block viewing comparison data or removing columns. Do not disable wishlist for a published out-of-stock entry.
- For an in-stock configuration, load the latest UC-06 cart revision and add quantity 1 using `expectedRevision`; show the returned cart count and link to `/cart`. Do not automatically replay an additive cart request after an uncertain result. Cart and wishlist actions must not remove or reorder comparison columns.
- Keep each resource's state and failure independent. Preserve confirmed data as visibly stale if refresh fails; provide retry. Reopening `/compare` refreshes server state. Do not add polling, cross-tab synchronization, account merging, or invented navigation/API behavior.

## Prompt D: Validation and Error Handling

**Objective:** Validate request/response contracts, present loading and recovery states, and prevent unconfirmed actions.

- Server: validate UUID `variantId` and reject request bodies/query parameters on comparison operations. Enforce publication for new additions, not for duplicate include or absent removal. Preserve exact UC statuses and safe messages for `VALIDATION_ERROR`, `VARIANT_NOT_FOUND`, `COMPARISON_LIMIT_REACHED`, `CATALOG_UNAVAILABLE`, and `COMPARISON_UNAVAILABLE`; do not convert service failure into empty/unavailable data.
- Client: disable each resource's mutation controls until that resource's membership is known and while its operation is pending. Prevent duplicate comparison submits. Disable cart for out-of-stock/unavailable entries and all catalog actions for unavailable entries; removal remains available.
- Validate the normalized success envelope and required comparison fields, unique variant IDs, `itemCount === items.length`, and the 0–3 limit. A malformed comparison response shows `Unable to load product comparison. Please try again.` Keep previously confirmed data visibly stale rather than showing fabricated current prices.
- No HTTP response shows `Unable to connect. Please check your connection and try again.` Reconcile uncertain comparison, wishlist, and cart outcomes with their owning resources before allowing another action; if reconciliation fails, keep only the affected controls disabled and provide retry.
- Display exact safe API messages in the relevant resource context. Never infer a missing value, silently evict/replace a configuration, claim unconfirmed membership, retry an additive cart operation automatically, or discard a successful comparison load because another resource failed.
