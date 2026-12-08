---
artifact_type: coding-prompt
status: Approved
uc_id: UC-018
uc_name: Find Help and Read FAQs
source_use_case: docs/01-inception/use-cases/uc-18-browse-help-and-faq.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-CG-NGUYENCAOTHIEM-LUNA-MEDIUM-MATCHED-REP1-UC018.json
experiment_configuration_checksum: sha256:22f1cb7ef4fbc2a3d90269d9cdff05fc9e84c9a438e5710374f46c08d49e3a05
generated_at: 2026-12-08T16:10:21+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-08T16:10:21.949+07:00
prompt_generation_started_epoch_ms: 1796721021950
prompt_generation_ended_at: 2026-12-08T16:11:56.731+07:00
prompt_generation_ended_epoch_ms: 1796721116732
prompt_generation_duration_seconds: 94.782
figma_source: clicon-v1-2026-09-21; nodes 447:9904 and 436:8148; manifest sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
---

# UC-018 Coding Prompt - Find Help and Read FAQs

## Generation boundaries

Use the immutable UC-018 functional specification, this approved response normalization, project rules, the existing Clicon source conventions, and the checksum-validated Figma dataset `clicon-v1-2026-09-21`. Generate source only under `finalsource/`. Preserve UC behavior, HTTP status, domain fields and safe messages. Do not invent live chat, phone service, external knowledge, seller features, payment/refund promises, or other unsupported behavior. Do not create or run functional tests or test cases. Capture generation and repair telemetry and the final source hash through the parent workflow.

## Prompt A: Backend API

**Objective:** Implement public, read-only help content endpoints in the existing NestJS architecture.

Implement:

- `GET /api/v1/help/topics`: no query parameters; return the fixed supported topics in this order: `orders`, `account`, `shopping`, `delivery`, `payments`. Return `popularQuestions` referencing zero to nine published FAQ IDs.
- `GET /api/v1/faqs`: accept optional `q` and `topic`. Trim `q`; blank means absent; enforce a maximum of 100 Unicode code points. Reject unknown or repeated query keys. `topic` must be one returned topic ID. Return the complete filtered set without pagination; the fixture contains at most 50 published answers.

Use a curated, ordered fixture with stable IDs. Search case-insensitive literal substrings in question, paragraph and bullet text. Combine `q` and `topic` with AND. Do not use fuzzy search or generated answers. Return only published entries. Each entry has exactly `id`, `topic`, `question`, `paragraphs`, `bullets`, and `links`; keep text nonempty and ensure at least one paragraph or bullet contains content. Each local `href` must target an already implemented route, including supported query or anchor forms. Keep popular-question references consistent with published entries.

Both successful endpoints use HTTP 200 and the normalized envelope `{ "success": true, "message": "<UC safe message>", "data": <domain payload> }`. The topic message is `Help topics retrieved.` and its domain payload contains `topics` and `popularQuestions`. The FAQ message is `FAQs retrieved.` and its domain payload contains `items`.

For errors, preserve the UC status and safe message through the centralized envelope `{ "success": false, "statusCode": <HTTP status>, "message": "<safe message>", "timestamp": "<server ISO-8601 UTC>", "path": "<pathname without query>" }`; omit `data` and the UC-specific `code` field in accordance with the approved project-wide normalization. Use HTTP 400 with `Please correct the highlighted fields.` for invalid filters, HTTP 503 with `Help content is temporarily unavailable. Please try again later.` for help/FAQ read failure, and HTTP 500 with `Unable to complete your request. Please try again later.` for unexpected errors. Do not expose internal details.

No database schema change or content-management UI is required. Keep UC-19 support submission outside this implementation.

## Prompt B: Frontend UI

**Objective:** Build the public help center and FAQ screens using the exact frozen design snapshots.

- Use Case: `UC-018 - Find Help and Read FAQs`
- Components: `HelpCenterPage` at `/help` and `FaqPage` at `/faqs`
- Technologies: React 18, TypeScript, Vite 8, Tailwind CSS 3, React Router 7, existing API client and state conventions
- Frozen Figma dataset: `clicon-v1-2026-09-21`, manifest checksum `sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd`; support screen node `447:9904`, FAQ screen node `436:8148`
- Reconstruct all visible elements and shared Clicon shell from those local snapshots, including the help hero/search, topic tiles, popular questions, contact cards, FAQ accordion and yellow support-form column. Preserve Public Sans and the documented orange, blue and green accents.

UC-backed controls are functional. Figma-only controls remain visual-only and must not gain invented navigation or APIs. At most one FAQ answer may be expanded; accordion headings must be keyboard operable. The FAQ support slot is only a location for UC-19 integration; in this UC-018-only build its form controls are disabled with an explanation and no support submission implementation is added. Replace `Chat with us` with `Send a support request`; disabled contact actions must not imply live chat or phone availability. Keep the layout consistent with the captured design and do not infer an unprovided mobile target.

Complete the frontend runtime visual gate with 100% visible-node coverage and deterministic perceptual similarity of at least `0.90`. Record any smallest token-consistent control placement required by the UC as a downstream visual inference.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect both pages to the public help API and preserve URL-driven navigation.

- Register public `/help` and `/faqs` routes. Customer Support opens `/help`; Need Help opens `/faqs`.
- On `/help`, load topics and popular questions. Topic tiles, shortcuts and popular-question links open `/faqs` with the appropriate `topic` or browser-only `question` query. Search submits on Enter or button. Implement shortcuts: Track Order → `/track-order`; Reset Password → `/forgot-password`; User & Account → `topic=account`; Wishlist & Compare → `topic=shopping`; Shipping & Billing → `topic=delivery`; Shopping Cart & Wallet → `topic=shopping` with visible label `Shopping Cart`; Payment Option → `topic=payments`. `Sell on Clicon` is disabled and explains `Seller features are not part of this project.` `CONTACT US` links to `/faqs#support`.
- Keep `q`, `topic` and `question` in the browser URL. Forward only `q` and `topic` to `GET /api/v1/faqs`; never forward `question`. A browser-only `question` is a 1–80 lowercase alphanumeric/hyphen ID. If it matches a returned item, expand that answer. If it is valid but absent or filtered out, show `This answer is not available in the current results.` without discarding other items. Allow explicit filter clearing.
- Direct `/faqs` without filters lists every published item in configured order, initially collapsed. Selecting a popular question clears incompatible filters. Ignore stale responses after filter changes.
- No matches show a clear-filter action and the independent UC-19 support form slot. A FAQ read failure must not disable that separate slot. Network failure offers manual retry.

Consume the normalized success envelope and read the domain payload from `response.data.data` (or the equivalent typed API-client result). Use the existing API service and state patterns; add no extra business behavior.

## Prompt D: Validation and Error Handling

**Objective:** Validate supported filters and provide clear loading, empty, unavailable and recovery states.

- Reject unknown/repeated API query keys, invalid topic IDs, malformed `q`, or `q` longer than 100 Unicode code points with HTTP 400 and safe message `Please correct the highlighted fields.` Offer an unfiltered `/faqs` link; do not silently substitute a topic.
- Show `Help content is temporarily unavailable. Please try again later.` with retry when topic or FAQ service data cannot be read; do not replace failure with guessed answers or placeholder contact claims. A missing optional topic image is not a whole-page failure.
- Keep no matches distinct from service failure. Keep unavailable deep links distinct from both. Render curated paragraphs and bullets as structured text.
- Disable only the relevant loading controls, expose loading state, and ignore stale filter responses. The FAQ support slot remains independent of FAQ loading.
- Use the approved centralized error envelope without the UC-specific `code` field. Do not bypass the centralized error filter or expose internal errors.

Do not create or run tests or test cases.
