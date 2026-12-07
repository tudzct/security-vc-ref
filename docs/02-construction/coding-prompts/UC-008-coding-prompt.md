---
artifact_type: coding-prompt
status: Approved
uc_id: UC-008
uc_name: Track Order
source_use_case: docs/01-inception/use-cases/uc-08-track-order.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-UC008-MATCHED-LUNA-HIGH-REP1.json
experiment_configuration_checksum: sha256:390e5b55a710cc93349ccbfc4d3511301a847bf15520a8d527d2dd7d4bbdecbf
schema_artifact: docs/02-construction/implementation/UC-008/schema.json
generated_at: 2026-12-07T08:35:45.030+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-07T08:35:45.030+07:00
prompt_generation_started_epoch_ms: 1796607345031
prompt_generation_ended_at: 2026-12-07T08:36:40.047+07:00
prompt_generation_ended_epoch_ms: 1796607400047
prompt_generation_duration_seconds: 55.016
figma_source: dataset clicon-v1-2026-09-21; nodes 418:10475 and 418:11361; manifest checksum sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-008 Coding Prompt - Track Order

## Generation boundaries

Implement only the behavior in immutable UC-008 and the referenced UC-007 order contract. Keep generated source under `finalsource/`. Do not create or run functional tests or test cases. Preserve HTTP status, business payload fields and safe messages. Use the approved shared response normalization: success is `{ success: true, message, data }`; errors are `{ success: false, statusCode, message, timestamp, path }`. Do not bypass the global interceptor/filter. Keep the lookup read-only, preserve order/payment/cart/inventory state, and do not add unrelated behavior. The backend schema proposal at `docs/02-construction/implementation/UC-008/schema.json` must be Approved before entity or migration edits. Record generation/repair telemetry and final source hash through the parent workflow.

## Prompt A: Backend API

**Objective:** Add the read-only order tracking lookup to the existing NestJS checkout/order domain.

Implement `POST /api/v1/orders/track` in the existing backend architecture. It is available to visitors and signed-in customers; account login is not required and does not replace the originating browser-context check. Resolve the existing browser context using the established UC-007 integration. Do not add an account, order UUID, quote ID, or fulfillment-status lookup input.

**Request body:** exactly `{ orderNumber: string, billingEmail: string }`. Reject unknown body fields and query parameters. Trim orderNumber, require 1–100 Unicode code points, reject control characters, and compare case-sensitively with the saved display order number. Trim and lowercase billingEmail, validate email syntax and a maximum of 254 characters, then compare it with the checkout contact snapshot. Accept no other lookup keys.

Resolve only an order available in the originating browser context whose saved checkout email matches. Unknown order, email mismatch, missing browser context and another browser's order all use the same HTTP 404 message. Do not reveal which part failed or return another order. Do not require the current cart or account session to exist.

Return HTTP 200 and `{ success: true, message: "Order tracking retrieved.", data: { tracking } }`. Build tracking from persisted order, item, fulfillment and event records: display order number; order status; placedAt; itemCount as the sum of saved purchased quantities; currency and saved total (including checkout shipping); fulfillmentStatus; nullable expectedDeliveryDate; deliveryTimeZone; nullable deliveredAt; and every event newest first with id, sequence, stage, occurredAt and message. Do not reprice from the catalog or expose contact/address, cart/order internal identifiers, or item-level details.

Order creation must establish one `ORDER_PLACED` fulfillment snapshot and sequence-1 placement event at the saved placedAt. Existing orders without tracking data receive only a one-time initialization from that persisted placement record. Later stages/estimates come from coherent experiment seed/setup data. Do not fabricate events, copy Figma sample history into an order, advance a stage with time, or add public/admin update APIs, carrier integration, email, polling, cancellation or payment changes. Reads and refreshes must not mutate order or fulfillment state. Implement only after the referenced schema is Approved; follow its relationships, constraints and migration plan.

Validate the full stored snapshot before returning it. Sequence values are positive and unique per order; events are nonempty; sequence 1 is ORDER_PLACED at placedAt; later event times are nondecreasing; stages follow ORDER_PLACED → PACKAGING → ON_THE_ROAD → DELIVERED without skipping/backtracking; highest sequence equals current status; deliveredAt is null unless DELIVERED and then equals the first DELIVERED event time. Messages are plain text, nonempty and at most 500 Unicode code points. An inconsistent record returns HTTP 503, not a plausible reconstructed timeline.

Preserve the UC safe error messages and statuses: 400 `Please correct the highlighted fields.`; 404 `No matching order is available. Check your order number and billing email in the browser used at checkout.`; 503 `Order tracking is temporarily unavailable. Please try again later.`; 500 `Unable to complete your request. Please try again later.` Let the centralized error filter add the timestamp and path. Do not leak internal errors.

## Prompt B: Frontend UI

**Objective:** Implement the lookup and tracking result pages from the frozen Figma snapshots.

- Use case: UC-008 Track Order.
- Components/pages: `TrackOrderPage` and `TrackOrderDetailsPage` in the existing React 18, TypeScript, Tailwind and React Router application.
- Frozen design source: dataset `clicon-v1-2026-09-21`, manifest `resource/figma-design-dataset/clicon-v1-2026-09-21/manifest.json`, checksum `sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd`; lookup node `418:10475` and result node `418:11361`. Both nodes have complete checksum-validated offline snapshots.
- Reconstruct both complete visible frames using their local design-context, screenshot, export and asset files; include the shared shell, breadcrumbs, Public Sans, two-column lookup form, summary card, four-step progress and activity rows. Preserve observed hierarchy and tokens: orange `#FA8232`, blue `#2DA5F3`, borders `#E4E7E9`, pale yellow `#FDFAE7`, green `#2DB224`.
- Required controls: labeled Order ID and Billing Email inputs, order-number help text, TRACK ORDER, arrival information, milestones with text as well as icons/colors, event list, Refresh tracking, and Track another order.
- Keep Figma-only controls visual-only. UC-required controls absent from a frame may be added with the smallest token-consistent adaptation and recorded downstream. Responsive layouts are implementation adaptations, not verified Figma frames. Do not silently omit visible nodes. The FE runtime visual gate requires 100% visible-node coverage and deterministic perceptual similarity `>= 0.90`.

## Prompt C: Frontend Logic and API Integration

**Objective:** Implement the lookup, result navigation and refresh behavior through the existing API client.

Submit `POST /api/v1/orders/track` with only `{ orderNumber, billingEmail }`; consume the domain payload from `response.data.tracking` (or the equivalent typed client result). Keep current form values separate from the submitted values associated with the visible result. Navigate to `/track-order/details` only after validating a successful tracking payload.

Register `/track-order` and `/track-order/details`; connect existing shared Track Order header/footer links to the lookup page. Keep lookup values and result in page-session memory only. Do not place order identifiers or billing email in URL path/query. Direct navigation or a full reload of the details route without valid in-memory state returns to the form with `Enter your order number and billing email to view tracking.` Track another order returns to the form and clears the previous result. Browser Back restores the form when state remains available.

For a new lookup, clear the old result before showing loading/error. For a same-order refresh, retain and label the current snapshot with `Refreshing tracking...`; if refresh fails, show `Could not refresh. Showing the previous result.` Ignore obsolete responses and responses after unmount. Derive progress from fulfillmentStatus only, render returned events in descending sequence, and format timestamp values in the returned delivery timezone. Treat expectedDeliveryDate as a local calendar date, not UTC midnight. A past undelivered estimate is labeled `The estimated arrival date has passed. Check the latest tracking activity.` A delivered order shows `Delivered on <deliveredAt>` and all stages complete. If no estimate exists, show `Estimated arrival is not available yet.`

## Prompt D: Validation and Error Handling

**Objective:** Complete client validation, pending states and safe feedback.

Before submission, trim the order number and require 1–100 Unicode code points with no control characters. Trim/lowercase billing email and validate email format and maximum 254 characters. Do not submit invalid values; keep field feedback visible and preserve form values after errors. Disable duplicate submission while a lookup is pending. During refresh, retain the prior result as specified in Prompt C.

Display the exact safe messages by HTTP status: 400 `Please correct the highlighted fields.`; 404 `No matching order is available. Check your order number and billing email in the browser used at checkout.`; 503 `Order tracking is temporarily unavailable. Please try again later.`; 500 `Unable to complete your request. Please try again later.` For no HTTP response, show `Unable to connect. Please check your connection and try again.` A malformed success payload shows `Unable to load tracking information. Please try again.` Do not disclose which lookup value matched. Keep the prior snapshot only for failed refresh; clear a prior result for a newly submitted lookup. Retry is a read-only lookup and must not modify any order or fulfillment data.
