---
artifact_type: coding-prompt
status: Approved
approved_at: 2026-11-18T09:10:06.589+07:00
approved_by: TungLamLuu
approval_source: Researcher confirmation in the active Codex chat
uc_id: UC-018
uc_name: Find Help and Read Frequently Asked Questions
source_use_case: docs/01-inception/use-cases/uc-18-browse-help-and-faq.md
experiment_configuration_artifact: docs/05-experiments/configurations/CONFIG-RQ3-UC018-20261118-001.json
experiment_configuration_checksum: sha256:5ba9822cd0ccdcd2e21b2a0a80b7cca3a091efec45d019c3a5456e712014b06f
generated_at: 2026-11-18T09:07:33.430+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-11-18T09:07:33.430+07:00
prompt_generation_started_epoch_ms: 1794967653431
prompt_generation_ended_at: 2026-11-18T09:08:45.372+07:00
prompt_generation_ended_epoch_ms: 1794967725372
prompt_generation_duration_seconds: 71.941
figma_source: clicon-v1-2026-09-21; nodes 447:9904 (24_Customer Support) and 436:8148 (21_FAQs); manifest sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638
google_sheets_source: not-applicable-to-functional-generation
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-018 Coding Prompt - Find Help and Read Frequently Asked Questions

## Generation boundaries

Implement only UC-018 from the immutable use case and the two checksum-valid frozen Figma snapshots. Generate or modify source only under `finalsource/`. Do not create or run functional tests or test cases. Preserve the approved public behavior, HTTP statuses, business fields and safe messages. Use the existing React/NestJS architecture, API client, response interceptor, validation factory and centralized exception filter.

The help content is a curated, ordered in-memory fixture. Do not add database entities, migrations, content-management features, external knowledge services, live chat, phone integration, seller workflows, refunds, cancellations or other unsupported promises. Keep the existing database schema unchanged. Reconstruct every visible group from both frozen frames with local dataset assets, while replacing unsafe or unsupported sample copy exactly as required by the UC.

Use the frozen dataset manifest `resource/figma-design-dataset/clicon-v1-2026-09-21/manifest.json`, primary node `447:9904`, additional node `436:8148`, and both local snapshot directories. The Help Center and FAQ frames are both required visual targets. UC-backed controls are functional; Figma-only controls remain visual-only unless an existing route already owns their behavior. Record any smallest necessary visual inference downstream rather than silently omitting a UC-required state.

## Prompt A: Backend API

**Objective:** Build the public help-topic and FAQ read APIs, their validation, deterministic filtering, and safe error behavior.

Create a NestJS `HelpModule` with controller, DTO, service, typed response models and a curated fixture. Register it in the existing application module without changing persistence.

### Endpoint 1: `GET /api/v1/help/topics`

- Public; no authentication guard.
- Accept no request body and no query keys. Unknown or repeated query keys are validation errors.
- Return HTTP 200 with message `Help topics retrieved.` and this domain payload inside the existing success envelope:

```json
{
  "topics": [
    { "id": "orders", "name": "Orders" },
    { "id": "account", "name": "Account" },
    { "id": "shopping", "name": "Shopping" },
    { "id": "delivery", "name": "Shipping and billing" },
    { "id": "payments", "name": "Payments" }
  ],
  "popularQuestions": [
    { "id": "getting-order-number", "question": "Where can I find my order number?" }
  ]
}
```

The topics are the fixed supported set. `popularQuestions` contains zero to nine entries and every referenced ID must exist in the published FAQ fixture.

### Endpoint 2: `GET /api/v1/faqs`

- Public; no authentication guard.
- Accept only optional `q` and `topic` query parameters. Reject unknown/repeated keys.
- Normalize `q` by trimming. Blank means absent. Enforce at most 100 Unicode code points.
- `topic`, when supplied, must be exactly one of `orders`, `account`, `shopping`, `delivery`, or `payments`.
- Apply a case-insensitive literal substring search across question, paragraph and bullet text. Do not use regular-expression semantics, fuzzy matching or generated answers.
- Combine `q` and `topic` with AND. Preserve the fixture's configured order. The fixture contains at most 50 published answers and the endpoint returns the complete filtered set without pagination.
- Each item has exactly `id`, `topic`, `question`, `paragraphs`, `bullets`, and `links`. IDs are stable unique lowercase slugs. Text fields are nonempty. `paragraphs` and `bullets` are ordered string arrays, with at least one of them containing content. Each link is `{ label, href }` and targets only an already implemented local route, including a supported query or anchor when appropriate.
- Return HTTP 200 with message `FAQs retrieved.` and `{ "items": [...] }` inside the existing success envelope. No match is a successful empty `items` array.

Seed only accurate experimental help content. Do not claim online payment, cancellation, refunds, seller tools, confirmation email, live chat or phone service where the project does not implement them.

### Errors and normalization

- Invalid input: HTTP 400, code `VALIDATION_ERROR`, message `Please correct the highlighted fields.`, with optional field `errors` only for this code.
- Help-content service failure: HTTP 503, code `HELP_UNAVAILABLE`, message `Help content is temporarily unavailable. Please try again later.`
- Unexpected internal failure: HTTP 500, code `INTERNAL_ERROR`, message `Unable to complete your request. Please try again later.`
- Let the existing centralized filter emit `{ success: false, statusCode, code, message, timestamp, path }`, omitting `data`; `path` is the actual pathname without the query string.
- Do not catch validation errors as service-unavailable errors. Translate only a genuine help-store/fixture access failure to `HELP_UNAVAILABLE`; let unrelated unexpected failures follow the centralized internal-error path.

## Prompt B: Frontend UI

**Objective:** Build the two public screens from the complete frozen Figma frames while applying the UC's content corrections.

Create `HelpCenterPage` for `/help` and `FaqPage` for `/faqs`, integrated into the existing shared Clicon header/footer shell.

### `/help` — node `447:9904`

Reconstruct the Customer Support frame at its 1920 × 2396 reference viewport, including the breadcrumb, help hero, support-agent image, keyword search, eight assistance tiles, popular-question section, contact section and shared footer. Preserve Public Sans, the blue navigation shell, orange active/search controls, pale section backgrounds, borders, spacing, tile hierarchy and local frozen assets.

- Search submits on Enter and the Search button and routes to `/faqs?q=<encoded trimmed query>`.
- Tile destinations: Track Order → `/track-order`; Reset Password → `/forgot-password`; User & Account → `/faqs?topic=account`; Wishlist & Compare → `/faqs?topic=shopping`; Shipping & Billing → `/faqs?topic=delivery`; Shopping Cart & Wallet → `/faqs?topic=shopping`, with its visible label corrected to `Shopping Cart`; Payment Option → `/faqs?topic=payments`.
- `Sell on Clicon` is visibly disabled and explains `Seller features are not part of this project.`
- Popular questions come from the API and link to `/faqs?question=<id>`.
- `CONTACT US` routes to `/faqs#support`.
- Replace `Chat with us` with `Send a support request`. Disable `Call now`; omit sample phone numbers, hours, email addresses and timezone claims when no real service is configured. Do not dial or expose Figma placeholder contact data.

### `/faqs` — node `436:8148`

Reconstruct the FAQ frame at its 1920 × 1636 reference viewport: breadcrumb, two-column content, FAQ accordion list, orange expanded state, plus/minus affordances, pale-yellow support-form column and shared footer. Replace filler text with curated API content and UC-defined feedback.

- Accordion headings are buttons with keyboard operation and correct `aria-expanded`/panel association. At most one item is expanded; clicking it again collapses it.
- `/faqs` with no filters initially shows all published answers with every item collapsed.
- The support-form visual slot remains present at `#support` for UC-19 integration. In this UC-18-only implementation its fields and send button are disabled with a concise explanation that support submission is not available in this feature yet. Do not implement duplicate submission logic.
- Provide explicit, visually distinct states for loading, invalid filters, unavailable deep link, no matches and service failure without replacing the whole shared shell.

Treat all visible Figma-only global controls as visual unless existing routes already implement them. Do not invent navigation or API behavior. Achieve 100% visible-node structural coverage across both frames and target deterministic perceptual similarity `>= 0.90` during the later runtime visual gate.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect the two pages to the public APIs and implement URL-driven navigation, filtering and accordion behavior.

Add typed help API functions to the existing Axios client:

- `getHelpTopics()` → `GET /v1/help/topics`
- `getFaqs({ q?, topic? })` → `GET /v1/faqs`

Consume the normalized success envelope and expose the domain `data` through typed results. Keep the browser-only `question` parameter out of the API request.

On `/help`, load topics and popular questions, render the configured tiles, and route searches/shortcuts using React Router. A topic returned by the server is the authority for selectable topic IDs.

On `/faqs`:

1. Parse `q`, `topic`, and `question` from the browser URL.
2. Validate browser-only `question` as a 1–80 character lowercase alphanumeric/hyphen slug. Invalid browser parameters show the validation state and a link to unfiltered `/faqs`; do not silently substitute another topic.
3. Send only valid `q` and `topic` to the FAQ API.
4. Ignore or cancel older responses when filters change so stale results cannot replace newer ones.
5. If a valid `question` exists in the returned items, expand it after loading. If it is absent or filtered out, keep the other results and show `This answer is not available in the current results.`
6. Selecting a popular question clears incompatible `q`/`topic` filters and navigates to its `question` deep link.
7. A clear-filter action navigates explicitly to `/faqs` and restores the unfiltered collection.

Render paragraphs and bullets as structured text and render only the fixture's approved local links. Keep FAQ loading state independent from the disabled UC-19 support-form slot.

## Prompt D: Validation and Error Handling

**Objective:** Complete client validation, request-state handling and recovery without inventing answers or fallback promises.

- Help search: trim before navigation; blank search navigates to unfiltered `/faqs`; enforce the same 100-Unicode-code-point maximum client-side and show a field-level message without calling the API when invalid.
- Query state: reject malformed `q`, `topic`, or `question` locally when detectable. For server HTTP 400, show `Please correct the highlighted fields.` and provide a link to unfiltered `/faqs`.
- No matches: show a clear no-results message, a clear-filter action and the visible support-form slot. This is not a service error.
- Unavailable deep link: show `This answer is not available in the current results.` without discarding the current FAQ collection.
- HTTP 503 or network failure: show `Help content is temporarily unavailable. Please try again later.` with a manual Retry action. A FAQ read failure must not alter the independent support-form slot.
- Unexpected HTTP 500: show `Unable to complete your request. Please try again later.`
- During requests, show a visible loading state, prevent duplicate retry/search actions where applicable, and preserve the last URL-driven intent. Do not substitute cached guesses, generated answers, filler content or Figma's unsupported contact claims after a failure.

Use the existing `ApiError` envelope shape and safely fall back to the UC-approved generic messages when the response body is unavailable or malformed.
