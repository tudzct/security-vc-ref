---
artifact_type: coding-prompt
status: Approved
approved_at: 2026-12-08T14:48:53+07:00
approved_by: NguyenCaoThiem
approval_source: Researcher approval in chat after review of the UC-017 A-D prompt and schema
uc_id: UC-017
uc_name: Rate a Delivered Order
source_use_case: docs/01-inception/use-cases/uc-17-rate-a-delivered-order.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-CG-NGUYENCAOTHIEM-LUNA-MEDIUM-MATCHED-REP1-UC017.json
experiment_configuration_checksum: sha256:1176cf883d3e8b538e159ac12a3b0713ee6738a9c18aeca7b07e88a36426b14a
generated_at: 2026-12-08T14:40:08.996+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-08T14:38:55.981+07:00
prompt_generation_started_epoch_ms: 1796715535981
prompt_generation_ended_at: 2026-12-08T14:40:08.996+07:00
prompt_generation_ended_epoch_ms: 1796715608997
prompt_generation_duration_seconds: 73.016
figma_source: dataset=clicon-v1-2026-09-21; frame=Clicon node 510:15928; node=510:15928; manifest_checksum=sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd
figma_snapshot: resource/figma-design-dataset/clicon-v1-2026-09-21/nodes/510-15928
figma_parent_receipt_node: 478:12692
schema_artifact: docs/02-construction/implementation/UC-017/schema.json
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
unresolved_functional_decisions: []
---

# UC-017 Coding Prompt - Rate a Delivered Order

## Generation boundaries

Use the approved immutable Clicon use case, project rules, approved schema record (if required), frozen Figma snapshot, and existing source conventions. Generate source code only under `finalsource/`. Do not create or run functional tests or test cases. Preserve approved behavior, HTTP status, business fields and safe messages; do not add unrelated behavior. Capture generation and repair telemetry and the final source hash through the parent workflow. Apply the project-wide API response normalization: successful domain payloads use `{ success: true, message, data }`; errors use `{ success: false, statusCode, message, timestamp, path }` with server-generated timestamp and actual pathname without query string. Do not return internal exception details.

## Prompt A: Backend API

**Objective:** Implement the authenticated order-review state and creation API for the signed-in account that owns an eligible delivered order.

Implement these endpoints:

- `GET /api/v1/account/orders/:orderId/review`
- `POST /api/v1/account/orders/:orderId/review`

Use the existing UC-02 session/authentication and account-order conventions. The session supplies the account identity; never accept `accountId`, `productId`, a delivered flag, timestamp, display name, or any ownership claim from the client. Require a UUID `orderId`. GET accepts no body or query parameters; reject a body on GET, query parameters, and unknown POST keys. POST accepts exactly:

```json
{
  "rating": 5,
  "feedback": "The order arrived as expected."
}
```

`rating` is a JSON integer from 1 through 5. Trim `feedback` and require 1–2000 Unicode code points. Return validation errors mapped to `rating` and/or `feedback` while preserving the correctable client draft.

Implement current account ownership and delivery eligibility using the approved UC-15/UC-08 data model and current order status. A guest receipt alone is insufficient; do not claim a guest order by email or later sign-in. Do not infer ownership from receipt email or fabricate delivery state.

GET returns HTTP 200 with this domain payload inside the normalized success envelope:

```json
{
  "canSubmit": true,
  "reason": null,
  "review": null
}
```

`reason` is `null`, `NOT_DELIVERED`, or `ALREADY_REVIEWED`. If a review exists, it takes precedence: `canSubmit=false`, `reason=ALREADY_REVIEWED`, and return the saved review. Otherwise return `canSubmit=true`, `reason=null` only for a delivered order; for an undelivered order return `canSubmit=false`, `reason=NOT_DELIVERED`. Do not expose another account's review data. An unauthenticated request returns 401; an unknown or unowned order returns generic 404 `This order is not available.`; review-state read failure returns the approved safe service-unavailable response.

POST checks current ownership, delivered state, and existing review at creation time; a prior GET is not authoritative. Persist exactly one order-level review. The review has `{ id, rating, feedback, createdAt }`; `id` is a UUID, `rating` an integer, `feedback` the normalized string, and `createdAt` a server-generated ISO-8601 UTC timestamp. First creation returns HTTP 201 with message `Review submitted.` and the persisted review in `data.review`. An identical repeat returns HTTP 200 with the existing review and original timestamp, without creating a duplicate. A different payload for an existing review returns HTTP 409 with message `This order already has a review.`. An undelivered order on submission returns HTTP 409 with message `You can review this order after delivery.`. An unknown/unowned order returns HTTP 404 with message `This order is not available.`. Authentication failure returns HTTP 401 with message `You must sign in to continue.`. Validation failure returns HTTP 400 with message `Please correct the highlighted fields.`. Temporary review service failure returns HTTP 503 with message `Order reviews are temporarily unavailable. Please try again later.`. Other unexpected failures return HTTP 500 with message `Unable to complete your request. Please try again later.`. The centralized error filter supplies the normalized safe envelope and any supported validation `errors` field; do not return stack traces or internal details.

Ensure the state check and creation are coherent under concurrent submissions from multiple tabs and enforce one review per order through the approved schema. Do not modify order/payment/fulfillment state or product `ratingAverage`/`reviewCount`. No product selector, public review feed, staff moderation, email, guest-claim, review edit, or delete behavior is in scope. Prepare a concrete `schema.json` Draft for any new persisted structure and wait for researcher approval before entity or migration changes.

## Prompt B: Frontend UI

**Objective:** Reconstruct the exact frozen order-detail Leave a Rating modal and connect its UC-defined states.

- Use Case: `UC-017 - Rate a Delivered Order`
- Component: order-detail review modal, integrated with the existing UC-16 account order detail action
- Technologies: React 18, TypeScript, Tailwind CSS 3, existing project UI patterns
- Frozen Figma dataset/node/checksum: `clicon-v1-2026-09-21` / `510:15928` / manifest `sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd`
- Snapshot: `resource/figma-design-dataset/clicon-v1-2026-09-21/nodes/510-15928`
- Required elements: centered white dialog over a dark overlay; corrected heading `Leave a Rating`; accessible close control; labelled rating dropdown with no preselected value and `Select a rating` placeholder; five-star options from 1–5; labelled feedback textarea; orange `PUBLISH REVIEW` action; pending, validation, eligibility, saved-review and recovery states.

Treat the full frozen frame and its asset map as the visual contract. Reconstruct every visible node/group and preserve the centered dialog, white surface, border/shadow, spacing, Public Sans typography, neutral grays and orange action color. The inspected captured modal source mistakenly labels its heading `Billing address`; render `Leave a Rating` as required by the immutable UC. Keep the captured five-star control as a dropdown but do not silently choose five stars. UC-defined controls are functional; Figma-only controls remain visual-only. Implement the supplementary close/focus, eligibility/loading/error and read-only review states from the UC without inventing navigation or APIs. Do not omit background/frame nodes from structural reconstruction. Do not create or run tests. Complete the FE runtime visual gate with 100% visible-node coverage and at least `0.90` deterministic perceptual similarity.

## Prompt C: Frontend Logic and API Integration

**Objective:** Integrate the order-detail review action with the API and maintain account-scoped review state.

Continue the existing UC-16 order-detail component. Load `GET /api/v1/account/orders/:orderId/review` for the current account/order without blocking receipt rendering. Clear review/modal state when the order or account changes. For a linked signed-in order that is not delivered, disable `Leave a Rating` and show `You can review this order after delivery.` For a guest receipt, do not request review data; disable the action and show `Reviews require an order linked to your signed-in account.` If the order's review state cannot load, keep the receipt visible and expose an appropriate retry-read action.

When eligible, opening the modal starts with no selected rating and empty feedback. Validate the rating and trimmed feedback before POST. Submit once to `POST /api/v1/account/orders/:orderId/review` with only `{ rating, feedback }`. Disable repeat submission and modal close while submitting. On confirmed success, close the modal, show `Review submitted.`, and change the action to `View your review`. Reopening displays the persisted rating and feedback read-only, without another submission action.

On HTTP 409 for an existing review, GET the same review resource and show the saved review; do not silently edit it. For an uncertain network/malformed response, keep the receipt visible, disable further submission, and reconcile by GET. If the review exists, show it as saved. If no review exists, allow a deliberate retry. If reconciliation fails, offer retry-read only; never start an automatic POST loop. Preserve the draft for correctable 400 validation errors and map field errors to rating/feedback. A 401 clears account/review state and returns to Sign In. Do not claim submission without evidence.

## Prompt D: Validation and Error Handling

**Objective:** Implement client validation, keyboard-accessible modal behavior, pending state and safe API error handling.

- Rating is required and must be one of the integer values 1–5; the initial value is unset.
- Trim feedback before submission; require 1–2000 Unicode code points. Associate field messages with their inputs and retain the draft after validation errors.
- Do not call the API for invalid input. The backend remains authoritative for ownership, delivery, and existing-review checks.
- While submitting, disable repeated submit and close controls. Escape, outside click, and the supplementary close control close the modal and discard its local draft when idle; restore focus to the opener. Ignore close requests while submission is pending until a confirmed or uncertain result state is established.
- Display the UC's exact safe messages for 400 `Please correct the highlighted fields.`, 401 `You must sign in to continue.`, 404 `This order is not available.`, 409 `You can review this order after delivery.` or `This order already has a review.`, 503 `Order reviews are temporarily unavailable. Please try again later.`, and 500 `Unable to complete your request. Please try again later.` Use the normalized server error envelope; show only safe messages.
- For unknown outcomes, explain that the result is being checked, retain the order receipt, and use GET reconciliation. Retry-read is available if reconciliation fails; no automatic POST retry.
- Do not add behavior beyond the UC: no product rating updates, no payment/inventory changes, no guest claim, and no review edit/delete.
