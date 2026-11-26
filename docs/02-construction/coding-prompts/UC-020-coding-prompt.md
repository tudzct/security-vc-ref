---
artifact_type: coding-prompt
status: Approved
uc_id: UC-020
uc_name: Browse and Read Blog Articles
source_use_case: docs/01-inception/use-cases/uc-20-browse-and-read-blog.md
experiment_configuration_artifact: docs/05-experiments/configurations/CONFIG-RQ3-UC020-20261124-001.json
experiment_configuration_checksum: sha256:bd37c676438f4d1a8fdd13c81ba0380d542ec01bdf1188fe078978e11291c593
generated_at: 2026-11-24T22:41:43.797+07:00
prompt_generation_timing_method: system_timestamp_delta
prompt_generation_started_at: 2026-11-24T22:40:21.644+07:00
prompt_generation_started_epoch_ms: 1795534821645
prompt_generation_ended_at: 2026-11-24T22:41:43.797+07:00
prompt_generation_ended_epoch_ms: 1795534903798
prompt_generation_duration_seconds: 82.153
figma_source: "clicon-v1-2026-09-21 / Clicon node 494:17620 / node 494:17620 / manifest sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638"
google_sheets_source: not-applicable
database_schema_artifact: docs/02-construction/implementation/UC-020/schema.json
database_schema_status: Approved
generation_output_root: finalsource/
functional_tests_allowed: false
approved_at: 2026-11-24T22:43:07.346+07:00
approval_source: "Researcher confirmation in Codex chat: xác nhận"
unresolved_functional_decisions: []
---

# UC-020 Coding Prompt - Browse and Read Blog Articles

## Generation boundaries

Implement only UC-020 from the immutable use case, this A-D prompt, the approved project rules, the researcher-approved `docs/02-construction/implementation/UC-020/schema.json`, the activated frozen Figma evidence, and existing `finalsource/` conventions. Generate source only under `finalsource/`. Do not create or run functional tests or test cases. Preserve the UC's behavior, HTTP statuses, business fields, exact safe messages, and public access. Do not add a CMS, advertising, newsletter, social posting, view-counter writes, tracking beacons, hidden popularity analytics, or unrelated behavior. The parent workflow owns generation/repair telemetry, Docker runtime evidence, and the final source hash.

The success examples already use the approved `{ success: true, message, data }` envelope. Return `{ message, data }` from controllers/services so the existing global response interceptor produces that exact shape once. Let the existing global exception filter produce errors with `success: false`, matching `statusCode`, `code`, safe `message`, server UTC `timestamp`, and the actual pathname without a query string; include `errors` only for `VALIDATION_ERROR`. Do not bypass or duplicate the interceptor/filter.

## Prompt A: Backend API

**Objective:** Build the public blog read API, persisted editorial data, exact filtering/sorting/pagination behavior, and safe error handling.

Create a `BlogModule` under `finalsource/be/src/modules/blog/`, register it with `AppModule`, and implement:

- `GET /api/v1/blog/metadata`
- `GET /api/v1/blog/articles`
- `GET /api/v1/blog/articles/:slug`

All three endpoints are public and require no login, request body, cookie, or authorization check. Metadata and detail reject query parameters. The list accepts only `q`, `category`, `tag`, `sort`, and `page`; reject unknown or repeated keys instead of silently normalizing them. Implement DTO/custom-pipe validation compatible with the existing global `ValidationPipe`, including inspection of the raw query string when necessary to detect repeated keys.

Implement the researcher-approved schema artifact exactly through explicit TypeORM entities and one reviewable migration; keep `synchronize: false`. Seed coherent deterministic editorial fixtures and local asset paths, with no fabricated comments, view counts, or analytics. Use a UC-21-facing comment-count reader boundary rather than a UC-020 counter column; a collection with no comment records derives count `0`. Do not create comment persistence.

Implement these contracts and rules in `BlogController`/`BlogService` plus focused DTO, entity, mapper, error, and count-reader files:

- `slug`: 1–160 lowercase alphanumeric words separated by single hyphens.
- `q`: trim, omit when blank, maximum 100 Unicode code points, and match a case-insensitive literal substring in title or excerpt. Escape SQL wildcard characters so the query remains literal.
- `category` and `tag`: exact known published-metadata slugs; at most one of each. All supplied filters combine with AND.
- `sort`: `newest`, `oldest`, or `popular`; default `popular`. Newest is `publishedAt DESC, id DESC`; oldest is both ascending; popular is derived public `commentCount DESC, publishedAt DESC, id DESC`.
- `page`: decimal integer 1–1,000,000; default 1. `pageSize` is fixed at 8. Out-of-range pages return empty `items` with current counts. `totalPages` is `ceil(totalItems / 8)` and is zero for an empty collection.
- Return only `PUBLISHED` articles with a non-null publication timestamp. Treat missing, draft, and removed direct slugs identically as `ARTICLE_NOT_FOUND`.
- Read list rows and total count consistently; never append pages or claim a frozen live list.
- Metadata preserves configured category/tag order, returns at most eight configured active gallery images, and returns the four newest published summaries ordered by `publishedAt DESC, id DESC` (or all when fewer than four).
- Detail returns one article with ordered typed body blocks. Map only the exact schemas: paragraph/heading `{ type, text }`; list `{ type, items }`; quote `{ type, text, attribution }`; image `{ type, url, alt, caption }`. Require at least one text block in seeded published content. Never expose arbitrary HTML.
- Summary fields are exactly `id`, `slug`, `title`, `excerpt`, nullable `imageUrl`, `imageAlt`, `authorName`, `category`, `tags`, `publishedAt`, and nonnegative integer `commentCount`. Use UUID article IDs and ISO UTC timestamps.
- Return exact messages: `Blog metadata retrieved.`, `Blog articles retrieved.`, and `Blog article retrieved.`

Errors must use these exact mappings:

- HTTP 400 / `VALIDATION_ERROR` / `Please correct the highlighted fields.` with field-error arrays when applicable.
- HTTP 404 / `ARTICLE_NOT_FOUND` / `This article is not available.`
- HTTP 503 / `BLOG_UNAVAILABLE` / `Blog content is temporarily unavailable. Please try again later.`
- HTTP 500 / `INTERNAL_ERROR` / `Unable to complete your request. Please try again later.`

Do not let storage errors, malformed records, or internal exception details reach the response. Do not transform a failure into fake article content.

## Prompt B: Frontend UI

**Objective:** Build the public blog list and detail experience, preserving the complete activated visual contract and every UC flow checkpoint.

- Use case: `UC-020 - Browse and Read Blog Articles`
- Pages: `BlogListPage` and `BlogDetailPage`
- Shared components: blog breadcrumb, sidebar, article card, article metadata row, pagination, body-block renderer, loading/error/empty states
- Technologies: React 18, TypeScript, Tailwind CSS 3, React Router 7, Axios, existing `AppShell`
- Activated frozen design: dataset `clicon-v1-2026-09-21`, frame `Clicon node 494:17620` (`25_Blog List`), node `494:17620`, manifest checksum `sha256:0224a22e26e2b91f139ba6656754f7cac75008e6e8a934a4561370ae8e275638`
- Local snapshot: `resource/figma-design-dataset/clicon-v1-2026-09-21/nodes/494-17620/`
- Detailed UI mapping: N/A; no inference/mismatch record is required at Draft time

Reconstruct every visible node/group in the activated frame using its local screenshot, design context, and assets. Preserve the Clicon shell, breadcrumb, 1320px desktop content area, left 400px sidebar, right 872px content column, two-column eight-card grid, search bar, sort control, category radio list, Latest Blog, Gallery, Popular Tag, outlined cards, orange actions, circular pagination, Public Sans typography, spacing, borders, colors, header, and footer. Replace unrelated Figma filler copy and sample counts with coherent API-backed UC content while preserving composition. Do not hardcode examples such as `738`.

Add `/blog` and `/blog/:slug` routes with reload support and add a Blog project-navigation link to the shared footer. Card image, title, and `Read more` open the detail route. Category/tag controls, search, sort, pagination, latest links, and comment-count anchor are functional because the UC defines them. Gallery images remain visual-only. Share icons remain visibly disabled with a scope explanation and must not claim sharing or copy success. Keep a disabled comments integration region for UC-21; do not implement comments.

For detail, use the UC-defined article-cover/body/sidebar composition and the activated frame's established shell/sidebar/card tokens. Render author/category/date consistently, typed body blocks in order, meaningful image alt text, accessible heading order, tags, latest articles excluding the current ID, and Back to blog recovery. Where the activated dataset has no separate detail/mobile frame, make only the smallest responsive inference: stack columns and cards without inventing controls, navigation, or API behavior.

The frontend workflow must later prove 100% activated-frame visible-node structural coverage and at least `0.90` deterministic perceptual similarity at the canonical desktop viewport. Do not create or run tests.

## Prompt C: Frontend Logic and API Integration

**Objective:** Connect the blog pages to the three APIs while preserving URL state, browser navigation, live-list behavior, and independent sidebar/article loading.

Create typed blog API functions through the existing Axios client for `/v1/blog/metadata`, `/v1/blog/articles`, and `/v1/blog/articles/:slug`; the client's `/api` base makes the effective endpoints `/api/v1/...`. Consume the normalized envelopes and read domain payloads from `response.data.data`. Define discriminated body-block types and exact summary/detail/metadata types; do not use `any` or arbitrary HTML rendering.

On `BlogListPage`:

1. Parse `q`, `category`, `tag`, `sort`, and `page` from `URLSearchParams`; preserve only the UC-defined values.
2. Load metadata independently from list content so sidebar failure has its own retry and does not erase readable cards.
3. Search on Enter or the search button. Category, tag, and sort changes apply immediately. Every filter/sort change writes the URL and resets `page=1`; All removes `category`; Clear filters restores the unfiltered default URL.
4. Replace cards when the page/filter changes; never append results. Keep the URL as the state source so Browser Back restores filters and page.
5. Use cancellation or monotonic request identity so older responses cannot replace the current URL's state.
6. Render the first three metadata `latest` entries in the list sidebar and navigate their image/title to the article slug.

On `BlogDetailPage`:

1. Fetch by the current slug and reset scroll/body/comment-anchor state when the slug changes.
2. Load metadata independently. Exclude the current article ID from `latest`, then render the first three.
3. Category and tag links navigate to `/blog?category=<slug>` or `/blog?tag=<slug>`; comment count targets the comments anchor without making article rendering depend on UC-21.
4. Ignore stale article responses after navigation so content from another slug can never appear under the current URL.
5. Browser Back returns naturally to the prior list query; Back to blog navigates to `/blog` when no history-specific recovery is available.

Format publication dates consistently in UTC and show a visible UTC note wherever dates appear. Use labelled image placeholders when an image is null or fails. Do not mutate shopping/account state and do not send any write request.

## Prompt D: Validation and Error Handling

**Objective:** Complete exact input validation, independent loading states, empty/not-found recovery, and safe API failure handling.

Validate client-generated state before sending it: `q` at most 100 Unicode code points after trimming; one category and one tag; `sort` in `newest|oldest|popular`; `page` a canonical decimal integer in 1–1,000,000; and no unknown or repeated browser query keys. For a directly loaded malformed URL, show the validation recovery state with a link/button to unfiltered `/blog`; do not silently rewrite it. The backend remains authoritative for unknown metadata slugs and direct API calls.

Use separate loading/error state for metadata and primary list/detail content. Disable the active search/filter/pagination action while its request is pending, show accessible progress text or skeletons without layout collapse, and prevent duplicate submissions. Preserve already readable article/list content when only metadata retry is needed.

Handle outcomes distinctly:

- Successful empty list: show an explicit no-results state and `Clear filters`; do not show an error or filler article.
- HTTP 400 `VALIDATION_ERROR`: show `Please correct the highlighted fields.` with recovery to unfiltered blog.
- HTTP 404 `ARTICLE_NOT_FOUND`: show `This article is not available.` plus Back to blog.
- HTTP 503 `BLOG_UNAVAILABLE`: show `Blog content is temporarily unavailable. Please try again later.` and retry the current list/article URL.
- HTTP 500 `INTERNAL_ERROR`, network failure, timeout, or malformed envelope: show `Unable to complete your request. Please try again later.` and a manual retry for the current URL.
- Broken/null images: show a labelled placeholder without substituting an unrelated asset.
- Empty optional latest/gallery groups: omit or show their bounded empty treatment without blocking primary content.
- Comment-service failure: keep the loaded article and disabled UC-21 comments region; do not erase article content.

Use only safe response messages and typed field errors. Never render raw exception objects, server internals, or HTML from API data. Do not add validation, mutations, or recovery behavior beyond the UC and existing approved baseline.
