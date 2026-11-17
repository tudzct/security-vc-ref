---
artifact_type: coding-prompt
status: Approved
approved_at: 2026-11-17T09:00:40.150+07:00
approved_by: TungLamLuu
approval_source: Researcher confirmation in the active Codex chat
uc_id: UC-017
uc_name: Rate a Delivered Order
source_use_case: docs/01-inception/use-cases/uc-17-rate-delivered-order.md
experiment_configuration_artifact: docs/05-experiments/configurations/CONFIG-RQ3-UC017-20261117-001.json
experiment_configuration_checksum: sha256:1535e0c2493be9c6a749cb6dcaacdd6584fac7107232a40a17bade50a6b0a9b2
database_schema_artifact: docs/02-construction/implementation/UC-017/schema.json
database_schema_status: Approved
generated_at: 2026-11-17T08:06:41.746+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-11-17T08:06:41.746+07:00
prompt_generation_started_epoch_ms: 1794877601746
prompt_generation_ended_at: 2026-11-17T08:08:03.097+07:00
prompt_generation_ended_epoch_ms: 1794877683098
prompt_generation_duration_seconds: 81.352
figma_source: clicon-v1-2026-09-21 / Clicon node 510:15928 / node 510:15928 / manifest sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638
google_sheets_source: not-applicable-to-functional-prompt
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-017 Coding Prompt - Rate a Delivered Order

## Generation boundaries

Use the approved immutable Clicon use case, project rules, approved database schema, connected-source provenance and existing source conventions. Generate source code only under `finalsource/`. Do not create or run functional tests or test cases. Preserve approved behavior, HTTP status, business fields and safe messages; do not add unrelated behavior. Capture generation/repair telemetry and the final source hash through the parent workflow.

Apply the project response normalization without changing UC semantics. Successful service/controller results must pass through the shared interceptor as `{ success: true, message, data }`. Errors must pass through the centralized filter as `{ success: false, statusCode, code, message, timestamp, path }`, with `errors` only for `VALIDATION_ERROR`; do not expose internal details or bypass the shared response pipeline.

## Prompt A: Backend API

**Objective:** Implement the protected order-review read/create API, persistence, eligibility rules, concurrency behavior and safe error contract for UC-017.

Create these endpoints under the existing NestJS `/api` global prefix:

- `GET /api/v1/account/orders/:orderId/review`
- `POST /api/v1/account/orders/:orderId/review`

Integrate them with the existing account-order controller/module conventions and `clicon_session` authentication. Only an active, verified signed-in customer whose `orders.customer_id` owns the order may read or submit its review. Do not infer ownership from receipt email, browser receipt tokens or later email matches. Unknown and unowned orders both return the generic `404 ORDER_NOT_FOUND` contract.

Use `docs/02-construction/implementation/UC-017/schema.json` after it is explicitly Approved. Add the `OrderReviewEntity`, the approved migration, DTOs and a focused order-review service. Reuse existing `OrderEntity`, `OrderFulfillmentEntity`, browser-session/customer authentication conventions, centralized response interceptor/filter and TypeORM transaction infrastructure. Keep `synchronize: false`. Do not update orders, payment, fulfillment, inventory, product `ratingAverage`/`reviewCount`, or any product-review/public-review data.

**Request contract:**

- `orderId` is a UUID. GET accepts no query parameters and no request body.
- POST accepts exactly `{ "rating": 5, "feedback": "The order arrived as expected." }`.
- `rating` must be a JSON integer from 1 through 5.
- Trim `feedback`; require 1 through 2000 Unicode code points after trimming.
- Reject unknown keys, POST query parameters, malformed UUIDs, GET bodies and invalid field values with `400 VALIDATION_ERROR`, message `Please correct the highlighted fields.`, and nonempty `errors.rating`, `errors.feedback` or `errors.orderId` arrays for the applicable paths.

**GET behavior and response:**

Read the authenticated account-owned order, its current fulfillment and its optional order review without blocking or changing the receipt resource. Return HTTP 200 with message `Order review retrieved.` and:

```json
{
  "canSubmit": true,
  "reason": null,
  "review": null
}
```

`reason` is exactly `null`, `NOT_DELIVERED` or `ALREADY_REVIEWED`. An existing review takes precedence and yields `canSubmit: false`, `reason: "ALREADY_REVIEWED"` and the persisted review. Otherwise `DELIVERED` yields `canSubmit: true`, while every other fulfillment state yields `canSubmit: false`, `reason: "NOT_DELIVERED"`. The review is either null or exactly `{ id, rating, feedback, createdAt }`, where `id` is a UUID and `createdAt` is server-generated ISO UTC.

**POST transaction and response:**

Normalize the submitted values once. In one coherent transaction, authenticate the customer; find and lock/check the account-owned order; read the existing review and fulfillment state; and enforce one review per order using the approved unique database constraint.

- If a review already exists and its normalized rating/feedback exactly match the request, return that unchanged persisted review with HTTP 200 and message `Review submitted.`. Do not issue an UPDATE and do not change `createdAt`.
- If a review exists with different content, return `409 REVIEW_ALREADY_EXISTS`, message `This order already has a review.`.
- If no review exists and current fulfillment is not `DELIVERED`, return `409 ORDER_NOT_DELIVERED`, message `You can review this order after delivery.`.
- If eligible, insert exactly one review and return it with HTTP 201 and message `Review submitted.`.
- If concurrent submissions race on the unique order constraint, reload the winner inside the controlled conflict path: identical normalized content returns HTTP 200; different content returns the 409 contract. Never create two rows or silently edit the winner.

Return all safe failures through the shared filter:

| HTTP | Code | Exact message |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | `Please correct the highlighted fields.` |
| 401 | `UNAUTHENTICATED` | `You must sign in to continue.` |
| 404 | `ORDER_NOT_FOUND` | `This order is not available.` |
| 409 | `ORDER_NOT_DELIVERED` | `You can review this order after delivery.` |
| 409 | `REVIEW_ALREADY_EXISTS` | `This order already has a review.` |
| 503 | `REVIEW_UNAVAILABLE` | `Order reviews are temporarily unavailable. Please try again later.` |
| 500 | `INTERNAL_ERROR` | `Unable to complete your request. Please try again later.` |

The error `path` is the actual pathname without query text. Do not leak database, authentication, stack or duplicate-key details.

## Prompt B: Frontend UI

**Objective:** Reconstruct the frozen UC-017 modal on the existing UC-16 order receipt while preserving the complete receipt behind its overlay.

- Use case: `UC-017 - Rate a Delivered Order`
- Main integration point: `finalsource/fe/src/pages/OrderDetailsPage.tsx`
- Supporting component: create a focused order-review modal/component when that keeps the page maintainable.
- Technologies: React 18, TypeScript, Vite 8 and Tailwind CSS 3 using the versions and conventions already pinned in `finalsource/fe`.
- Frozen visual source: dataset `clicon-v1-2026-09-21`, frame `Clicon node 510:15928`, node `510:15928`, manifest checksum `sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638`.
- Detailed UI mapping: N/A; use the complete frozen snapshot and record only any actual inference downstream.

Reconstruct every visible node/group in the frozen modal state and preserve the existing order-detail page/header/sidebar/receipt behind the dark overlay. Match the centered white dialog, proportions, header divider, field spacing, typography, borders, orange accents, rating control, feedback textarea and orange `PUBLISH REVIEW` button. Correct the Figma heading from `BILLING ADDRESS` to `Leave a Rating`. Replace the source's preselected five-star value with the UC-required neutral `Select a rating`; do not silently submit five stars.

The functional modal must provide:

- a labelled integer rating choice from 1 through 5 with clear selected-star/value state;
- a labelled feedback textarea and field-level validation messages;
- the orange `PUBLISH REVIEW` action;
- an accessible supplementary close control using the nearest frame tokens, because close behavior is required but no visible close control is captured;
- pending/disabled state, eligibility/loading/error state, success feedback, and a read-only saved-review view;
- focus containment while open, initial focus, Escape/outside-click close when allowed, and focus restoration to `Leave a Rating`/`View your review`.

When a saved review exists, the action label is `View your review`; reopening shows the persisted rating, feedback and creation time read-only and offers no second submission. When the account-owned order is not delivered, disable submission and show `You can review this order after delivery.`. On a guest receipt, do not request private review data; disable the action with `Reviews require an order linked to your signed-in account.`. Figma-only navigation/decorative controls remain visual-only unless already functional in the current application.

The frontend workflow must reconstruct 100% of visible frozen nodes and complete deterministic Docker runtime screenshot comparison at the canonical viewport with perceptual similarity `>= 0.90`. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Integrate review eligibility, creation, reconciliation and private-state lifecycle without blocking the UC-16 receipt.

Create a typed API module such as `finalsource/fe/src/api/orderReview.ts` using the existing `httpClient`. Define and strictly validate the normalized envelopes and domain shapes for review state, review creation and the UC error envelope. Call only:

- `GET /v1/account/orders/:orderId/review`
- `POST /v1/account/orders/:orderId/review`

On an account order-detail route, load review state for the current `orderId` after/alongside the receipt. A review-state failure must not hide or block the receipt. Ignore stale/aborted results after route or account changes. On guest receipt routes, make no review API call and show the guest-disabled explanation.

Open the editable modal only when `canSubmit` is true. Initialize it with no rating and empty feedback every time a discarded draft is reopened. On submit, trim feedback, validate locally, set one pending state and send exactly one POST `{ rating, feedback }`. Disable repeated submit and all close paths while the request is actively pending.

On confirmed HTTP 201 or identical-repeat HTTP 200, require a valid persisted review object, replace local eligibility with that review, close the editable modal, show `Review submitted.`, and change the action to `View your review`. Never claim success from request intent, a malformed response or a network error.

On `409 REVIEW_ALREADY_EXISTS`, or when a POST outcome is uncertain, disable further POST attempts and reconcile with the same GET resource. If GET returns an existing review, show it as the saved result. If GET confirms no review and `canSubmit` remains true, allow a deliberate user retry. If reconciliation fails, offer retry-read only and do not automatically POST again. Clear review data, drafts, pending state and success/error notices when `orderId` or authenticated account changes.

## Prompt D: Validation and Error Handling

**Objective:** Complete client validation, modal interaction, loading/error recovery and exact UC exception behavior.

Before POST, require a chosen integer rating 1-5 and trimmed feedback of 1-2000 Unicode code points. Preserve the correctable draft for `400 VALIDATION_ERROR`, map server `errors.rating` and `errors.feedback` to their labelled fields, focus the first invalid field, and show the safe summary message. The displayed GET eligibility never substitutes for the POST server check.

Handle failures exactly:

- `401 UNAUTHENTICATED`: clear account and review state, close private review UI, and navigate to Sign In using the existing auth-store flow.
- `404 ORDER_NOT_FOUND`: show the generic order-unavailable behavior already used by the account receipt; reveal no ownership information.
- `409 ORDER_NOT_DELIVERED`: preserve the draft, update eligibility to not delivered, close or disable submission, and show `You can review this order after delivery.`.
- `409 REVIEW_ALREADY_EXISTS`: preserve local input only until the required GET reconciliation finishes; then prefer the persisted read-only review.
- `503 REVIEW_UNAVAILABLE`, network errors and malformed responses: keep the receipt visible, show a safe review-specific error and offer explicit retry-read. For an uncertain POST, never auto-repost.
- `500 INTERNAL_ERROR`: show only the UC safe message and allow the same non-automatic recovery path.

When not submitting, Escape, outside click and the supplementary close control discard the local draft, close the dialog and restore focus to the opener. During submission they remain disabled until a confirmed response or uncertain-outcome state is established. Provide accessible status/alert announcements without adding a new navigation flow, public review page, moderation flow, product selector or product-rating behavior.

## Researcher approval gate

This Draft and `docs/02-construction/implementation/UC-017/schema.json` require explicit researcher approval before run activation, source mutation or migration work. After approval, update both artifacts in place to `Approved`; do not reinterpret the immutable UC or expand the schema/API scope.
