---
artifact_type: coding-prompt
status: Approved
approved_at: 2026-11-17T07:06:30.214+07:00
approved_by: TungLamLuu
approval_source: Researcher confirmation in the active Codex chat
uc_id: UC-016
uc_name: View Order Details
source_use_case: docs/01-inception/use-cases/uc-16-view-order-details.md
experiment_configuration_artifact: docs/05-experiments/configurations/CONFIG-RQ3-UC016-20261116-001.json
experiment_configuration_checksum: sha256:7d7dfa2714a7a6bfaa972b13a322ffcbcdd8a3f85eaa04b069ac14d0723bc053
generated_at: 2026-11-17T07:03:57.193+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-11-17T07:03:57.193+07:00
prompt_generation_started_epoch_ms: 1794873837193
prompt_generation_ended_at: 2026-11-17T07:04:55.926+07:00
prompt_generation_ended_epoch_ms: 1794873895926
prompt_generation_duration_seconds: 58.733
figma_source: "clicon-v1-2026-09-21 / Clicon node 478:12692 / sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638"
google_sheets_source: not-applicable
schema_artifact: docs/02-construction/implementation/UC-016/schema.json
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-016 Coding Prompt - View Order Details

## Generation boundaries

Implement the immutable UC in `finalsource/` after approval of this Draft and its schema. Use the frozen Figma capture for desktop. Verify through Docker Compose v2 and retain the workflow's timing, evidence and source hash. Do not create or run functional tests or test cases.

## Prompt A — Backend API

Implement GET `/api/v1/account/orders/:orderId` in the account module and GET `/api/v1/checkout/orders/:orderId` in checkout. Accept only a UUID path parameter with no request body or query parameters. For the account endpoint resolve an active verified session using UC-15 conventions and require exact stored order-to-customer association. Allow the same owner in any browser with an eligible session. For checkout reuse UC-07’s stored origin-browser confirmation relationship and its at-least-seven-day access window measured from quote creation. Account login is independent of this check. Use a common receipt read once the applicable gate has passed. Keep UC-08’s tracking lookup behavior intact.

Return HTTP 200 through the shared response interceptor with message `Order details retrieved.` and `data.order` containing id, orderNumber, orderStatus, paymentMethod, paymentStatus, placedAt, currency, itemCount, items, totals, billingAddress, shippingAddress, contact, orderNotes and tracking. Use the exact nested keys, nullability and types in the immutable UC. Retain order item positions, purchased options, names, unit prices, images and category labels from snapshots. Use existing saved billing and effective shipping addresses, contact and notes. Capture optional category and image snapshots for new orders according to the approved schema. Never populate historical gaps from current catalog, profile or address-book values. Convert saved decimal amounts to integer USD cents without rounding inconsistent values into validity. Check lineTotal, subtotal, discount, shipping, tax, total and summed itemCount. Read order and fulfillment consistently, using the UC-08 event sequence, stage progression, delivery timezone and estimated/delivered date semantics. Preserve PLACED/CASH_ON_DELIVERY/UNPAID. The receipt read changes no session expiry, orders, inventory, cart, payment or reviews.

## Prompt B — Frontend UI

Create both receipt routes, `/account/orders/:orderId` and `/orders/:orderId`, using the same receipt content. Reconstruct all visible groups of frozen node `478:12692` in the account shell, including sidebar, back arrow, summary, four milestones, activity, Products/Price/Quantity/Sub-Total table and addresses/notes columns. Apply Public Sans, orange progress, blue totals and light borders. Preserve the guest adaptation in the shared public shell. Display a compact breakdown of saved subtotal, discount, shipping, tax and total. Show summed quantity in the summary and distinct line count in the table heading. Render purchased names/options as receipt text with a placeholder for absent images and omit absent category labels. Show the saved contact labeled `Order contact` in both address sections and `No order notes.` for null. Apply UC-08 date and milestone display, including deliveredAt for delivered orders. Keep Leave a Rating disabled with a short explanation in the UC-16 build. Use accessible headings, activity, table labels and loading/error feedback. Record any necessary visual inference and verify full visible-node coverage and deterministic similarity of at least 0.90.

## Prompt C — Frontend integration

Connect UC-15 View Details to the account detail route using the selected persisted order ID. Connect UC-07 View Order to the guest detail route using the confirmed order ID. Support direct navigation and reload. From account detail return to `/account/orders` with the valid previously visited page when supplied by local navigation state. From guest detail return to `/shop`. Choose the endpoint from the current route and consume `data.order` from the existing typed API client. Key loading, retry and response handling by route context and ID. Clear the prior order on any route change and ignore obsolete responses. Account rejection remains on the account recovery path. Receipt viewing is independent of UC-17 eligibility.

## Prompt D — Validation and recovery

Use the centralized error filter with the approved envelope, preserving the UC’s domain code and optional validation field errors through the existing filter. Return 400 VALIDATION_ERROR / `Please correct the highlighted fields.` for malformed input, 401 UNAUTHENTICATED / `You must sign in to continue.` for missing or ineligible account session, identical 404 ORDER_NOT_FOUND / `This order is not available.` for unknown or inaccessible orders, and 503 ORDER_DETAILS_UNAVAILABLE / `Order details are temporarily unavailable. Please try again later.` for temporarily unavailable or inconsistent required data. Unexpected failures use 500 INTERNAL_ERROR / `Unable to complete your request. Please try again later.`. The account 401 clears personal receipt state and redirects to `/sign-in`. Render generic unavailable state and safe return link on 404. Validate the ID before fetching and validate receipt shape before rendering. On network failure show `Unable to connect. Please check your connection and try again.` and on invalid receipt data show `Unable to load order details. Please try again.` Retry only the current read and keep stale receipt content hidden.
