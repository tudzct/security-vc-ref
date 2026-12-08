artifact_type: coding-prompt
status: Approved
uc_id: UC-019
uc_name: Submit a Support Request
source_use_case: docs/01-inception/use-cases/uc-19-submit-support-request.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-CG-NGUYENCAOTHIEM-LUNA-MEDIUM-MATCHED-REP1-UC019.json
experiment_configuration_checksum: sha256:83f6a0a6a50ffb3a02270b52c247ca618bdbb6d420cb775e9572aab84b1396a4
database_schema_artifact: docs/02-construction/implementation/UC-019/schema.json
generated_at: 2026-12-08T23:49:24.883+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-08T23:47:53.803+07:00
prompt_generation_started_epoch_ms: 1796748473803
prompt_generation_ended_at: 2026-12-08T23:49:24.883+07:00
prompt_generation_ended_epoch_ms: 1796748564883
prompt_generation_duration_seconds: 91.08
figma_source: dataset=clicon-v1-2026-09-21; frame=Clicon node 436:8148; node=436:8148; manifest_checksum=sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-019 Coding Prompt - Submit a Support Request

## Generation boundaries

Use the approved immutable Clicon use case, project rules, database schema, connected-source provenance and existing source conventions. Generate source code only under `finalsource/`. Do not create or run functional tests or test cases. Preserve approved behavior, HTTP status, business fields and safe messages, do not add unrelated behavior, and capture generation/repair telemetry plus the final source hash through the parent workflow.

The use case is the functional contract. Do not add email delivery, support-agent assignment or replies, a public request lookup, login requirements, account/order mutations, or a response-time promise. The FAQ accordion and help content must remain usable independently of support-request availability.

Before changing persisted entities or migrations, use the Draft schema proposal at `docs/02-construction/implementation/UC-019/schema.json` and stop for researcher approval of that exact schema. Do not activate a run or edit entities/migrations until the schema is Approved. The UC leaves rate-limit counter/storage and reference-generation algorithms open; follow the approved schema and preserve every observable contract below.

## Prompt A: Backend API

**Objective:** Implement durable, idempotent public support-request submission and server-side validation.

Create `POST /api/v1/support/requests` in the existing NestJS help/support module. The endpoint is public; a visitor or signed-in customer may submit it, and login does not replace the supplied contact email. Keep the established `/api` prefix and centralized response interceptor/filter.

**REQUEST FORMAT:** Accept exactly these four JSON keys: `submissionId`, `email`, `subject`, and `message`; reject missing or extra keys. `submissionId` is a UUID. Trim and lowercase `email`, validate its format, and limit it to 254 characters. Trim `subject`, require 3–150 Unicode code points. `message` is required as a key and is either `null` or trimmed text of 1–2000 Unicode code points; convert empty or whitespace-only input to `null`.

Persist one durable request per `submissionId`, including the normalized content, a unique display reference, status `RECEIVED`, and server-generated receipt time. A first accepted submission returns HTTP 201. A repeated ID with identical normalized content returns HTTP 200 with the original reference, status, and unchanged receipt time; it does not consume another new-request allowance. A repeated ID with different normalized content returns HTTP 409 and never replaces the original record. Preserve these results under competing requests. Retain the ID/result association for the lifetime of the request in this experiment. The reference example `SUP-00001234` is illustrative; return a unique, non-empty reference without treating that format as fixed.

Return successful responses through the project envelope `{ "success": true, "message": "Your support request has been recorded.", "data": { "request": { "reference": "...", "status": "RECEIVED", "receivedAt": "..." } } }`. Keep the UC's 201 first-receipt and 200 identical-replay statuses. Do not echo submitted email, subject, or message in the receipt. `receivedAt` is a server ISO-8601 UTC value and is stable on replay.

Enforce at most three new requests per normalized email and ten per client IP in the preceding hour. An identified identical replay consumes no new-request allowance. On rejection, return HTTP 429 with a positive integer `retryAfterSeconds` matching the `Retry-After` header and the time until all applicable budgets permit a new request. A rejected request must not extend its own wait. Do not lock accounts. The UC does not prescribe the counter or storage algorithm; use only a researcher-approved schema decision and document the chosen algorithm there.

Map the UC failure cases to HTTP status and safe message: 400 `Please correct the highlighted fields.`; 409 `This submission identifier was already used for different content.`; 429 `Too many support requests. Please try again later.`; 503 `Support requests are temporarily unavailable. Please try again later.`; and 500 `Unable to complete your request. Please try again later.` Return the centralized safe error envelope `{ "success": false, "statusCode": <HTTP status>, "message": "<safe message>", "timestamp": "<server ISO-8601 UTC>", "path": "<pathname without query>" }`; omit `data` and do not bypass the global filter. Validation errors may include the project's supported field-error map. Do not expose internal storage or exception details.

Implement the backend flow in the existing help/support architecture. No email adapter, agent workflow, or unrelated dependency is required. Do not edit entities or migrations before the required `schema.json` proposal is Approved.

## Prompt B: Frontend UI

**Objective:** Enable the support form in the existing FAQ page and reconstruct the frozen Figma frame.

- Use Case: `UC-019 - Submit a Support Request`
- Component: existing FAQ page support panel (`FaqPage` / `SupportSlot`)
- Technologies: React 18, TypeScript, Vite, React Router, Tailwind/CSS conventions already present in the target project
- Target Figma frame: `21_FAQs`, dataset `clicon-v1-2026-09-21`, node `436:8148`
- Frozen dataset manifest checksum: `sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd`
- Detailed UI mapping: not required unless an inference, mismatch, or omission needs a downstream record
- Required elements: preserve the existing FAQ list/accordion and enable its support panel with accessible Email address, Subject, and optional Message controls plus the orange SEND MESSAGE action.

Treat that frozen node as the complete visual contract for this page. Reconstruct its hierarchy, header/breadcrumb, FAQ column, pale-yellow support panel, field sizing/borders, spacing, orange action, typography, footer, and all other visible nodes. Use the existing project styling system and local captured assets. Replace the filler support-panel copy with exactly `Send a question about this project. Your request will be recorded.` Keep the form controls visually consistent with the frame. Add only the UC-required confirmation, validation, pending, uncertainty, and retry feedback states. Do not use a Figma URL or node from the immutable UC in place of the activated dataset. The dataset contains this FAQ frame only; retain the existing `/faqs#support` Contact Us entry from the customer-support page without inventing another screen or design. Keep Figma-only elements visual-only and do not create new navigation/API behavior from them. Record any minimal UC-required visual inference downstream. Complete the runtime visual gate with 100% visible-node coverage and at least `0.90` deterministic perceptual similarity. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect the FAQ support form to the public API and preserve safe retry behavior.

Continue the existing `SupportSlot` in `FaqPage`. Keep controlled draft fields, a submission UUID, pending state, uncertainty/retry state, feedback, and any active wait. Call `POST /api/v1/support/requests` through the existing API client with `{ submissionId, email, subject, message }`; send the normalized body used for that submission.

Allocate a UUID when a visitor deliberately begins a new submission. Send once; do not automatically retry. Prevent double submission. After a confirmed 201 or identical-replay 200 success, read the domain request from the normalized API result, show `Your support request has been recorded.` and its reference, clear the submitted fields, and allow a new request.

On a timeout, network failure, or malformed response where persistence is unknown, keep the exact body and ID in the active form, preserve the entered fields, show `We could not confirm receipt. Retry this submission to check.`, and disable editing until the visitor retries the same submission or explicitly starts a different one. Explain that starting another request may create a duplicate if the first succeeded. Retrying must use the same ID and unchanged normalized body. A full reload may discard local form state; do not claim that the prior request failed. Never show receipt before a confirmed success envelope. Do not navigate away from the FAQ page or replace the FAQ accordion.

## Prompt D: Validation and Error Handling

**Objective:** Validate UC-defined fields and present API errors without losing user input.

- Loading: disable SEND MESSAGE while pending, show a clear pending indicator, and prevent duplicate submissions. Keep the FAQ content interactive.
- Client validation: require a valid trimmed email up to 254 characters; a trimmed subject of 3–150 Unicode code points; a message key may be empty/whitespace and becomes `null`, otherwise trim and cap at 2000 Unicode code points. Generate a UUID for a deliberate new submission. Do not add name, order ID, authentication, or other fields.
- HTTP 400: show `Please correct the highlighted fields.` and applicable field errors; preserve inputs.
- HTTP 409: show `This submission identifier was already used for different content.`; preserve the original server record and do not claim the changed content was saved.
- HTTP 429: show `Too many support requests. Please try again later.`, respect the returned positive `retryAfterSeconds`/`Retry-After`, and do not extend the wait after a rejected attempt.
- HTTP 503: show `Support requests are temporarily unavailable. Please try again later.` A definite 503 rejection stores no request; preserve the inputs and current submission ID for a deliberate retry. Allocate a new ID only if the visitor explicitly chooses to start a different request.
- HTTP 500 or other definite safe error: display the centralized safe message without exposing internals. Treat transport/malformed-response uncertainty using Prompt C's same-ID retry behavior.

Do not call the API when client validation fails. Preserve the exact normalized request body and ID for an uncertain retry. A new ID is allocated only when the visitor deliberately starts a different request. Confirmation means recorded only; do not imply email delivery, agent assignment, or a response deadline.
