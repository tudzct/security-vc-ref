---
artifact_type: coding-prompt
status: Approved
uc_id: UC-019
uc_name: Submit a Support Request
source_use_case: docs/01-inception/use-cases/uc-19-submit-support-request.md
experiment_configuration_artifact: docs/05-experiments/configurations/CONFIG-UC019-20261118-001.json
experiment_configuration_checksum: sha256:724af6a27b909f69727a3825dfa809b8318acbb5be10758c7ca44bc98497aa02
schema_artifact: docs/02-construction/implementation/UC-019/schema.json
schema_status: Approved
approved_by: TungLamLuu
approved_at: 2026-11-18T14:50:25.303+07:00
approval_source: "Researcher message: Phê duyệt prompt và schema UC-019"
generated_at: 2026-11-18T14:46:51.367+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-11-18T14:45:20.937+07:00
prompt_generation_started_epoch_ms: 1794987920937
prompt_generation_ended_at: 2026-11-18T14:46:51.367+07:00
prompt_generation_ended_epoch_ms: 1794988011368
prompt_generation_duration_seconds: 90.431
figma_source: clicon-v1-2026-09-21 / nodes 436:8148 and 447:9904 / manifest sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-019 Coding Prompt - Submit a Support Request

## Generation boundaries

Use the approved immutable Clicon UC-019, project rules, approved database schema record, connected-design provenance and existing source conventions. Generate source code only under `finalsource/`. Do not create or run functional tests or test cases. Preserve the UC's behavior, HTTP statuses, business fields and exact safe messages. Do not add email delivery, support-agent assignment, live chat, response-time promises, admin operations, public request lookup or unrelated behavior.

Apply the approved response normalization. Successful domain payloads are returned through `{ success: true, message, data }`. Errors use the centralized safe base envelope `{ success: false, statusCode, message, timestamp, path }` and retain only the UC-defined safe business fields `code`, validation `errors`, and 429 `retryAfterSeconds` where applicable. Do not bypass the global interceptor or exception filter to construct raw HTTP responses.

Before entity or migration edits, require `docs/02-construction/implementation/UC-019/schema.json` to be `Approved`. Preserve `synchronize: false`. Capture first-pass generation telemetry, bounded technical/UI/flow repair telemetry and the final source hash through the parent workflow.

## Prompt A: Backend API

**Objective:** Implement durable, public support-request creation with validation, exact replay behavior, observable rate limits and centralized error handling.

Extend the existing NestJS Help capability with:

`POST /api/v1/support/requests`

This endpoint is **PUBLIC**. It must not require login or email verification, and an authenticated browser must not replace the submitted contact email.

### Request format

Accept a JSON object with exactly these four required keys and no query or extra keys:

```json
{
  "submissionId": "0dc7d181-b96e-4d89-8e2c-a8daa162d777",
  "email": "customer@example.com",
  "subject": "Question about my order",
  "message": null
}
```

Validate and normalize as follows:

- `submissionId`: UUID string.
- `email`: string, trim and lowercase, valid email format, maximum 254 characters.
- `subject`: string, trim, 3-150 Unicode code points.
- `message`: required key whose value is either `null` or a string. Trim strings; empty or whitespace-only becomes `null`; otherwise require 1-2000 Unicode code points.
- Reject unknown body keys, query keys and client-supplied identity/status/reference/timestamp fields.

Use a DTO class for runtime validation and explicit normalization. Keep controller logic thin. Implement business behavior in the Help service or a focused support-request service owned by the Help module, with TypeORM persistence defined by the approved schema.

### Durable create, replay and concurrency behavior

For a previously unseen `submissionId`:

1. Evaluate both one-hour new-request budgets: at most three accepted new requests for the normalized email and at most ten accepted new requests for the client IP.
2. If allowed, atomically persist exactly one request with the normalized fields, a unique nonempty display reference, status `RECEIVED`, and a server UTC timestamp.
3. Record the accepted new-request rate-limit events. A rejected request must not create or extend an event.
4. Return HTTP 201.

For an existing `submissionId`:

- Compare the stored normalized email, subject and message with the incoming normalized body.
- If all match, return HTTP 200 with the original reference, status and unchanged `receivedAt`. Do not consume a new-request allowance.
- If any differ, return HTTP 409 `SUBMISSION_CONFLICT`. Never replace or update the first request.

Enforce one-result-per-ID under competing requests with the approved database uniqueness and transaction/concurrency handling. A duplicate-key race must resolve to either the stored identical replay response or the conflict response; it must never create two requests. Use the existing shared rate-limit storage approved by the schema record rather than adding unapproved tables or retaining a raw client IP on the request row.

### Success payload

For HTTP 201 first receipt and HTTP 200 identical replay, use the exact safe message `Your support request has been recorded.` and this domain payload:

```json
{
  "request": {
    "reference": "SUP-00001234",
    "status": "RECEIVED",
    "receivedAt": "2026-09-19T10:00:00.000Z"
  }
}
```

The shown reference format is illustrative, not a fixed public-format rule. `receivedAt` is server-generated ISO-8601 UTC and remains unchanged on replay. Do not echo email, subject, message, submission ID, client IP or other private request content in the response.

The normalized HTTP success response is:

```json
{
  "success": true,
  "message": "Your support request has been recorded.",
  "data": {
    "request": {
      "reference": "SUP-00001234",
      "status": "RECEIVED",
      "receivedAt": "2026-09-19T10:00:00.000Z"
    }
  }
}
```

### Error handling

Use centralized exceptions/filtering and preserve these contracts:

| HTTP | Code | Exact message |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | `Please correct the highlighted fields.` |
| 409 | `SUBMISSION_CONFLICT` | `This submission identifier was already used for different content.` |
| 429 | `SUPPORT_RATE_LIMITED` | `Too many support requests. Please try again later.` |
| 503 | `SUPPORT_UNAVAILABLE` | `Support requests are temporarily unavailable. Please try again later.` |
| 500 | `INTERNAL_ERROR` | `Unable to complete your request. Please try again later.` |

The base error envelope requires `success`, matching `statusCode`, safe `message`, server ISO-8601 UTC `timestamp`, and the actual pathname `/api/v1/support/requests` without a query string. Include safe `code` for the listed business errors. Include `errors` only for `VALIDATION_ERROR`, mapping input paths to nonempty string arrays. For 429, include a positive integer `retryAfterSeconds` and matching `Retry-After` header equal to the seconds until every applicable budget permits a new request. Do not expose internal exceptions, SQL details or stack traces.

Definite persistence rejection returns 503 `SUPPORT_UNAVAILABLE`. A malformed request returns 400 without storing a row. Keep OpenAPI metadata aligned with all request, success and error contracts.

## Prompt B: Frontend UI

**Objective:** Turn the existing disabled FAQ support slot into the functional UC-019 form while preserving the complete FAQ page and frozen Figma visual contract.

- Use Case: `UC-019 - Submit a Support Request`
- Primary component: existing `SupportSlot` within `FaqPage`
- Route and anchor: `/faqs#support`
- Technologies: React 18, TypeScript, Vite 8, Tailwind CSS 3 and React Router 7 using existing project conventions
- Frozen design: dataset `clicon-v1-2026-09-21`, primary node `436:8148`, related entry-context node `447:9904`, manifest checksum `sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638`
- Detailed UI mapping: N/A; no disputed visual inference exists

Treat the frozen dataset as the complete visual contract. Reconstruct every visible group in the target FAQ page through the existing layout/page components, without duplicating application chrome already rendered by the current app. Preserve the FAQ accordion and the right-hand pale-yellow support panel. UC-backed controls are functional; unrelated Figma-only controls remain visual-only unless already supported by another UC.

The support panel must retain the Figma hierarchy and visual tokens:

- Pale-yellow bordered panel aligned to the right of the FAQ accordion on desktop.
- Heading area based on `Don't find your answer, Ask for support.`
- Replace filler copy with exactly `Send a question about this project. Your request will be recorded.`
- Accessible visible labels for `Email address`, `Subject`, and `Message (Optional)` even when placeholders are present.
- White email and subject inputs, a white optional-message textarea, and the orange `SEND MESSAGE` action with arrow treatment consistent with the snapshot.
- Add pending, inline validation, form-level error, retry-wait, uncertain-outcome and confirmed-reference states as the smallest token-consistent supplements. Do not replace or hide the FAQ accordion.
- Confirmation must say `Your support request has been recorded.` and visibly display the returned reference. It must not imply email delivery, staff assignment, reply time or a support response.

The `Customer Support` Contact Us action from node `447:9904` must reach `/faqs#support` using existing routing patterns. Do not invent a second page or API.

Use semantic form markup, associated labels, field descriptions/errors, keyboard access, visible focus styles and appropriate live regions. Preserve responsive usability with a single-column layout at narrow widths while maintaining the dataset's desktop proportions and tokens. The frontend runtime visual gate must verify 100% visible-node structural coverage and deterministic perceptual similarity of at least `0.90`. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect the support form to the public API and implement first submission, identical replay and deliberate-new-request behavior.

Extend the existing Help API client with a typed function for:

`POST /v1/support/requests`

Maintain form state for email, subject, optional message, client-generated submission UUID, the exact normalized payload used for submission, pending state, field errors, form feedback, retry-wait seconds, uncertain outcome and confirmed request result.

Before the first request in a submission attempt:

- Apply client-applicable normalization from Prompt A.
- Allocate one fresh UUID for the normalized body.
- Freeze that UUID and exact normalized body for the attempt.
- Disable double submission while the request is pending.

Send:

```json
{
  "submissionId": "<current attempt UUID>",
  "email": "<trimmed lowercased email>",
  "subject": "<trimmed subject>",
  "message": "<trimmed message or null>"
}
```

Consume the normalized success envelope and read the domain result from `response.data.data.request` or the equivalent typed API-client result.

On HTTP 201 or HTTP 200 identical replay, in order:

1. Display `Your support request has been recorded.` and the returned reference.
2. Preserve the returned status and timestamp for the confirmation display only as needed.
3. Clear the submitted email, subject and message fields.
4. Mark the completed attempt immutable and allow the application user to deliberately start a new request, which allocates a fresh UUID only when the new submission begins.

For a transport failure, timeout or malformed response where persistence is unknown:

- Do not claim failure or success.
- Retain the exact frozen body and UUID.
- Display exactly `We could not confirm receipt. Retry this submission to check.`
- Disable editing of that active attempt.
- Offer retry with the exact same body and UUID; do not auto-retry.
- Offer an explicit start-different-request action that warns it may create a duplicate if the first request succeeded.

A full reload may discard local uncertain-attempt state; do not claim the prior request failed. Do not implement lookup by email or reference.

## Prompt D: Validation and Error Handling

**Objective:** Complete client validation, pending behavior and status-specific feedback without disturbing FAQ functionality.

Before calling the API, enforce only these client-applicable rules:

- Valid trimmed email, maximum 254 characters.
- Trimmed subject containing 3-150 Unicode code points.
- Optional message becomes `null` when empty/whitespace-only; otherwise 1-2000 Unicode code points.
- A valid current submission UUID and exactly the four request keys from Prompt A.

Do not call the API when client validation fails. Display accessible inline errors beside the corresponding fields while preserving the typed values. The backend remains authoritative.

While pending, disable the editable controls and submit action, show a clear in-panel progress indicator and prevent duplicate submission.

Handle API outcomes as follows:

- `400 VALIDATION_ERROR`: preserve inputs, map safe `errors` entries to fields, and show `Please correct the highlighted fields.`
- `409 SUBMISSION_CONFLICT`: preserve and lock the original active attempt, show `This submission identifier was already used for different content.`, and never claim the changed content was saved.
- `429 SUPPORT_RATE_LIMITED`: preserve inputs, show `Too many support requests. Please try again later.`, display the positive wait, and keep submission disabled until the reported wait has elapsed. A rejected limit response must not extend the wait on the client.
- `503 SUPPORT_UNAVAILABLE`: preserve inputs and show `Support requests are temporarily unavailable. Please try again later.`
- Definite `500 INTERNAL_ERROR`: preserve inputs and show `Unable to complete your request. Please try again later.`
- Transport failure, timeout, cancellation after send or malformed response: enter the uncertain same-ID retry state from Prompt C rather than treating it as a definite rejection.

Keep all feedback local to the support panel so FAQ loading, filtering and accordion behavior remain usable during a support-request failure. Never show a receipt before a confirmed 200/201 success envelope.
