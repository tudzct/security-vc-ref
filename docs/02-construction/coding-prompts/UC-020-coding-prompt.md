---
artifact_type: coding-prompt
status: Approved
uc_id: UC-020
uc_name: Browse and Read Blog Articles
source_use_case: docs/01-inception/use-cases/uc-20-browse-and-read-blog.md
experiment_configuration_artifact: docs/05-experiments/configurations/RQ3-CG-NGUYENCAOTHIEM-LUNA-MEDIUM-MATCHED-REP1-UC020.json
experiment_configuration_checksum: sha256:5bdc0cc7ee406151364ba1d656b189b2b327d2ecbd4531832bf9ed1fe8834aa1
generated_at: 2026-12-09T09:17:30.871+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-12-09T09:16:17.917+07:00
prompt_generation_started_epoch_ms: 1796782577918
prompt_generation_ended_at: 2026-12-09T09:17:30.871+07:00
prompt_generation_ended_epoch_ms: 1796782650872
prompt_generation_duration_seconds: 72.954
figma_source: clicon-v1-2026-09-21; nodes 494:17620 (25_Blog List), 494:18663 (26_Blog Detail); manifest sha256:b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd
google_sheets_source: not-applicable
generation_output_root: finalsource/
functional_tests_allowed: false
unresolved_functional_decisions: Blog persistence/content schema remains a project decision; prepare and approve docs/02-construction/implementation/UC-020/schema.json before entity/migration edits.
---

# UC-020 Coding Prompt - Browse and Read Blog Articles

## Generation boundaries

Use immutable UC-020, the project context, approved API response normalization, the approved schema record when available, connected-source provenance and existing source conventions. Generate source code only under `finalsource/`. Do not create or run functional tests or test cases. Preserve approved UC behavior, HTTP status, business fields and safe messages; do not add unrelated behavior. Capture generation/repair telemetry and the final source hash through the parent workflow. Keep UC-21 comment content/posting outside this use case; show comment counts only from its provided data integration.

## Prompt A: Backend API

**Objective:** Implement the public blog metadata, article-list and article-detail read APIs with published visibility and the exact UC query, sorting, pagination and content-block behavior.

Create these public endpoints under the existing NestJS `/api` global prefix:

- `GET /api/v1/blog/metadata` (controller route `v1/blog/metadata`): return configured published categories and tags, latest published article summaries, and up to eight configured gallery images.
- `GET /api/v1/blog/articles` (controller route `v1/blog/articles`): accept only `q`, `category`, `tag`, `sort`, and `page`; reject unknown or repeated query keys. `q` is trimmed text up to 100 Unicode code points, with blank omitted. Category and tag are exact known published metadata slugs. `sort` is `newest`, `oldest`, or `popular` and defaults to `popular`. `page` is a decimal integer from 1 through 1,000,000 and defaults to 1. Use fixed `pageSize=8`; all supplied filters combine with AND. Search is a case-insensitive literal substring match over title and excerpt. Category/tag selector changes apply immediately; only one of each can be active. Return an empty page for an out-of-range page with current counts.
- `GET /api/v1/blog/articles/:slug` (controller route `v1/blog/articles/:slug`): accept a 1–160 character lowercase alphanumeric slug with single hyphens between words. Return the complete published article and its ordered body blocks.

There is no authentication requirement. Return only published content. Stable tie-breakers: newest sorts `publishedAt` descending then `id` descending; oldest sorts both ascending; popular sorts public UC-21 `commentCount` descending, then `publishedAt` and `id` descending. Latest uses the four newest published summaries, or all available if fewer; detail excludes itself before selecting the three sidebar entries. Keep configured metadata order. Query counts and page rows must be a consistent read. Do not write view counters or shopping/account state.

**REQUEST FORMAT:** No request bodies. Metadata/detail accept no query parameters. List query parameters are described above. Reject duplicate query keys rather than silently selecting one value.

**IMPLEMENTATION:** Use the established NestJS module/controller/service/DTO structure, with strict validation and Swagger metadata. Persisted article, category, tag, relationship, body-block and gallery representation remain subject to the separately reviewed Draft schema at `docs/02-construction/implementation/UC-020/schema.json`; do not introduce entity or migration changes until that schema is explicitly approved. Use a coherent published content source and assets. Do not include authoring/CMS behavior, fabricated content, a ranking algorithm, ad service or tracking beacon. Blog article fixtures must use one coherent `authorName`; no source-template filler or fixed example comment counts.

**DOMAIN SUCCESS PAYLOADS FROM UC:**

- Metadata: `{ categories: [{ slug, name }], tags: [{ slug, name }], latest: [ArticleSummary], gallery: [{ url, alt }] }`.
- List: `{ items: [ArticleSummary], page, pageSize: 8, totalItems, totalPages }`, where `totalPages = ceil(totalItems / 8)` and is zero when empty.
- Detail: `{ article: ArticleSummary & { body: BodyBlock[] } }`.
- ArticleSummary keys: `id` (UUID), unique `slug`, nonempty `title`, `excerpt`, `authorName`, `imageAlt`; nullable `imageUrl`; `category: { slug, name }`; `tags: [{ slug, name }]`; UTC ISO `publishedAt`; nonnegative integer `commentCount` from UC-21.
- Body blocks are only: `{ type: "paragraph"|"heading", text }`; `{ type: "list", items: nonempty string[] }`; `{ type: "quote", text, attribution: string|null }`; `{ type: "image", url, alt, caption: string|null }`. Require at least one text block; text is plain text, with no arbitrary HTML field.

**NORMALIZED HTTP SUCCESS RESPONSE:** Wrap each UC domain payload as `{ "success": true, "message": "<safe UC message>", "data": <domain payload> }`. Use messages `Blog metadata retrieved.`, `Blog articles retrieved.`, and `Blog article retrieved.` respectively. Preserve HTTP 200.

**ERROR HANDLING:** Preserve these HTTP statuses and safe messages: 400 `Please correct the highlighted fields.` for `VALIDATION_ERROR`; 404 `This article is not available.` for `ARTICLE_NOT_FOUND`; 503 `Blog content is temporarily unavailable. Please try again later.` for `BLOG_UNAVAILABLE`; 500 `Unable to complete your request. Please try again later.` for `INTERNAL_ERROR`. Emit the centralized safe envelope `{ success: false, statusCode, message, timestamp, path }`, with the real request pathname and server-generated UTC timestamp. Do not expose internal errors or bypass the global filter. A successful empty collection is not an error. A removed/unpublished slug is 404. Keep the validation/service/unavailable distinctions and allow retry for 503.

## Prompt B: Frontend UI

**Objective:** Build the public `BlogListPage` and `BlogDetailPage` in React, TypeScript and Tailwind from the complete frozen UC-020 Figma snapshots.

- Use Case: UC-020 - Browse and Read Blog Articles
- Components: `BlogListPage`, `BlogDetailPage`, reusable article cards/sidebar/body-block renderer and shared pagination as appropriate.
- Technologies: Existing React 18, TypeScript, Vite 8, Tailwind CSS 3 and React Router 7 versions from the project manifests/lockfiles.
- Frozen Figma dataset: `clicon-v1-2026-09-21`; list node `494:17620` (`25_Blog List`); detail node `494:18663` (`26_Blog Detail`); manifest SHA-256 `b53a81fbe104e9e58991353a3013d931d3e6c6b5537c9967f6cc3c1e25dff7dd`.
- Detailed UI mapping: not applicable unless a concrete mismatch, omission dispute or reviewer request requires a downstream reconstruction record.
- Required UI: retain the shared marketplace shell and add a shared-footer link to `/blog`; list/detail breadcrumbs; desktop two-column content with category filter sidebar, latest-blog group, eight-image gallery, popular tags, keyword search, sort control, two-column article cards and pagination; article detail cover, coherent author/category/date metadata, structured body, related/latest sidebar and UC-21 comments region. Match Public Sans, spacing, colors, borders, icons and imagery from the frozen frames/assets.

Treat both snapshots as the complete visual contracts. Reconstruct every visible node/group and asset; do not use the unrelated sample copy or hardcoded sample author/count values as data. UC-backed controls are functional. Figma-only controls, including the shared header shopping/account shortcuts and share icons, remain visual-only unless their behavior already exists in the project; do not invent new navigation or APIs. Share icons stay disabled with a short scope explanation. Article comment counts link to the detail comments anchor. Preserve the two-column article grid, sidebar sections, orange Read more/pagination and detail cover/body composition. Ensure accessible heading order and meaningful alt text. The screenshot shows static layout, while all other behavior follows the UC. Figma-only gallery images are visual context, not navigation destinations.

When a UC-required control/state is absent from the frame, place the smallest token-consistent inference and record it downstream. The React skill must achieve 100% visible-node coverage and deterministic perceptual similarity `>= 0.90` after the required Docker runtime visual comparison. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Integrate list and detail routes with the three read APIs and preserve browser navigation state.

Add public reload-safe React Router routes `/blog` and `/blog/:slug`. Use the existing API client and typed response envelope. Fetch metadata independently from primary list/article content so a sidebar metadata failure can show its own retry state while article content remains readable. Do not treat comment-service failure as article failure.

- Metadata request: `GET /api/v1/blog/metadata`.
- List request: `GET /api/v1/blog/articles` with only URL-backed `q`, `category`, `tag`, `sort`, and `page` values. Keep these filters/page in the browser URL. Submit search on Enter or button; category/tag/sort apply immediately. Any filter/sort change resets page to 1. “All” clears category; only one category and one tag can be active. No results must offer Clear filters.
- Detail request: `GET /api/v1/blog/articles/:slug`.
- Success responses use `{ success: true, message, data }`; read the domain payload from the existing client’s typed `data` field.
- Render body blocks with semantic React components, never as arbitrary HTML. Format dates consistently in UTC and show a visible timezone note wherever a date is displayed.
- Render gallery and article images from configured data; use labelled placeholders for missing article images. Render Latest Blog and Popular Tag links to their UC-defined destinations only. Gallery images are not navigation links.
- Comment-count links navigate to the detail comments anchor. Comments themselves are loaded independently through the UC-21 integration; keep its comment form disabled until that integration exists.
- On filter changes, update the URL and replace page data rather than appending. Browser Back restores the previous list filters/page. On article change reset scroll/body/comment state. Ignore stale responses after navigation so one article cannot appear under another slug. Manual retry for network/malformed-response failures retries the current URL. A live list can shift between pages; do not claim a frozen result set.

## Prompt D: Validation and Error Handling

**Objective:** Complete strict client input handling, loading/empty/error states and recovery without adding unsupported business behavior.

- Validate only UC-defined slug/query shapes and category/tag membership. Duplicate/unknown query keys, malformed/unknown category or tag, unsupported sort, invalid page, and malformed slug must show recovery to an unfiltered blog rather than silently rewriting invalid input. Never call the list API for invalid client input.
- Loading: expose an accessible loading indicator; disable relevant filter/search/pagination controls during their request and prevent duplicate submission where applicable.
- Empty results: show a clear no-results state with Clear filters. A successful empty published collection remains a valid empty state.
- 400: display `Please correct the highlighted fields.` and offer recovery to the unfiltered blog.
- 404 detail: display `This article is not available.` and a Back to blog action.
- 503: display `Blog content is temporarily unavailable. Please try again later.` and a retry for the current list/article; metadata/sidebar failure may retry separately.
- Network or malformed response: show a recoverable error and manual retry for the current URL. Do not render an error as a fabricated article or count.
- Broken image: use a labelled placeholder without replacing the article.
- Keep a loaded article visible if comments fail; show the comment-region failure independently.
- Client validation must remain within UC requirements; server validation is authoritative. Do not claim a copy/share/newsletter action succeeded or add behavior unsupported by the UC.
