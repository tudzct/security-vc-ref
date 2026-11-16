---
artifact_type: coding-prompt
status: Approved
approved_at: 2026-11-16T22:14:24.309+07:00
approved_by: TungLamLuu
approval_source: Researcher confirmation in the active Codex chat
uc_id: UC-015
uc_name: View Account Order History
source_use_case: docs/01-inception/use-cases/uc-15-view-order-history.md
experiment_configuration_artifact: docs/05-experiments/configurations/CONFIG-RQ3-UC015-20261116-001.json
experiment_configuration_checksum: sha256:d7fbf1adb956bd1ca0d7ac046162cf1d32222e6baabbb083b6c215c49dc139d5
generated_at: 2026-11-16T21:58:41.554+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-11-16T21:58:41.554+07:00
prompt_generation_started_epoch_ms: 1794841121554
prompt_generation_ended_at: 2026-11-16T21:59:33.035+07:00
prompt_generation_ended_epoch_ms: 1794841173036
prompt_generation_duration_seconds: 51.482
figma_source: "clicon-v1-2026-09-21 / 28_Dasboard_Order History / 478:10910 / sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638"
google_sheets_source: not-applicable
schema_artifact: docs/02-construction/implementation/UC-015/schema.json
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-015 Coding Prompt - View Account Order History

## Generation boundaries

Use the immutable UC as the functional contract and the checksum-verified local snapshot for the desktop visual contract. Implement under finalsource/ using existing FE/BE conventions. Wait for approval of this Draft and the linked schema before any source mutation. Retain generation and repair telemetry and the final source hash through the parent workflow. Verify through Docker Compose v2. Do not create or run functional tests or test cases.

## Prompt A: Backend API

Add GET /api/v1/account/orders under the existing NestJS account API. Use the current browser session to resolve an active, verified customer on every request without extending the session. Reject a GET body, unknown/repeated query keys and page values other than decimal integers from 1 to 1000000. Omitted page defaults to 1. Accept no client ownership, status or browser filters.

Read count and page from a consistent database view scoped to orders explicitly linked to the session customer. Order by placedAt DESC, id DESC, with page size 12. Read saved order totals and line quantities and the current UC-08 fulfillment record. Sum purchased quantities. Map ORDER_PLACED, PACKAGING and ON_THE_ROAD to IN_PROGRESS and DELIVERED to COMPLETED. Keep orderStatus PLACED, currency USD and UTC placedAt. Do not derive delivery from dates or payment from delivery.

Return HTTP 200 through the shared interceptor with message "Order history retrieved." and data containing items, page, pageSize, totalItems, totalPages and displayTimeZone (America/Los_Angeles). Each item contains id, orderNumber, orderStatus, fulfillmentStatus, displayStatus, placedAt, currency, total and itemCount. total is a nonnegative integer number of saved cents. Empty history has zero items and pages. An out-of-range page keeps the requested number and current counts with empty items. Do not expose quote, contact, address, payment or customer data.

Extend UC-07 forward-only under the approved schema. Bind a new quote to the resolved customer or confirmed guest state. At first placement require the same valid customer or continued guest state. Reject missing/expired auth for a bound quote and reject customer changes and guest-to-account transitions. Distinguish session service failure from guest state. Copy the original association to the new order within UC-07's transaction. Preserve UC-07 original-browser checks, quote and placement success shapes, and repeat-result behavior. Return eligible prior placement before evaluating current login ownership. A repeat cannot reassign the order, create a second order or clear a newer cart. Preserve browser-scoped collections and UC-08 tracking eligibility. Leave historical ownership null.

## Prompt B: Frontend UI

Build OrderHistoryPage at /account/orders using React, TypeScript and Tailwind. Resolve the local manifest and reconstruct the shell, sidebar, title, table and pagination from the desktop node. Use Public Sans and the snapshot's spacing, borders, header fill and orange active controls. Display Order ID, Status, Date, Total and Action. Show saved order number, orange IN PROGRESS or green COMPLETED, saved date with a small timezone label, USD amount and "N items." Render blue View Details and its arrow as a disabled action with "Order details are not available yet."

Preserve implemented sidebar routes and add Order History links in implemented account sidebars and the existing dashboard. Bind actual rows and page counts to the table. The UC explicitly omits the detached single-order sample and replaces static placeholders, including CANCELED samples and fixed page count, with defined runtime data. Document these frame differences when measuring structural coverage and similarity. Preserve other visible groups and use visual-only controls where the frame has no UC-backed action. Measure the rendered design against the deterministic desktop reference, with 100% applicable visible-node coverage and target similarity >= 0.90. Apply the nearest design tokens to the supplemental loading, empty, invalid, and error states.

## Prompt C: Frontend Logic and API Integration

Resolve the active session and URL page before loading order history through the existing API client. Omit page from the browser URL for page 1. Preserve direct navigation, reload and back/forward. Track account, page and request identity so stale results cannot populate the table. Replace rows and counts on success. Render all numbered pages for at most seven pages. Otherwise show first, last, current and adjacent pages with noninteractive gap ellipses. Hide pagination for zero or one page. Mark the active page accessibly and disable previous/next at boundaries and controls while loading.

If totalItems is zero, display "You have no orders linked to this account yet." with Browse products to /shop. If totalItems is positive and the selected page has no rows, show "This page has no orders." with Go to first page. Format saved timestamps in America/Los_Angeles and saved amounts as USD cents. Preserve the UC-07 disabled View Order action.

In checkout show "This order will be linked to your signed-in account." or "Guest order" from the session used for quoting. Invalidate the quote and obtain a fresh one on identity changes. Preserve the form and require an explicit new PLACE ORDER click. Reconcile an unresolved placement through the existing UC-07 flow before replacing that quote.

## Prompt D: Validation and Error Handling

Use the centralized safe error response with success, statusCode, message, timestamp and pathname. Preserve the UC's documented business code and optional validation errors using fields the existing global filter already supports. Emit 400 VALIDATION_ERROR with "Please correct the highlighted fields." for invalid query/body, including the documented page message when applicable. Return 401 UNAUTHENTICATED with "You must sign in to continue." for missing or expired required authentication. Return 503 ORDER_HISTORY_UNAVAILABLE with "Order history is temporarily unavailable. Please try again later." for service or snapshot inconsistencies and 500 INTERNAL_ERROR with "Unable to complete your request. Please try again later." for unexpected errors.

At first placement, return 409 CHECKOUT_ACCOUNT_CHANGED with "Your checkout account changed. Review a new quote before placing your order." for a change in eligible identity. Return 503 CHECKOUT_UNAVAILABLE with "Checkout is temporarily unavailable. Please try again later." if quote or placement identity resolution fails. Preserve checkout state on failure and never automatically resubmit after 401 or 409.

Validate the URL query before fetching and offer navigation to /account/orders for invalid input. On 401 clear order data and navigate to /sign-in. For service failure offer retry on the current page and do not show old rows under its page number. Show "Unable to connect. Please check your connection and try again." for network failure and "Unable to load order history. Please try again." for malformed success data. Treat missing saved snapshots and unsupported fulfillment values as service errors. Do not fabricate rows, totals, or a successful empty state.
