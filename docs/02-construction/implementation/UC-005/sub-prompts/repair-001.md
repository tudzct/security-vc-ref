# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-005 - View Product Details`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-005-security-coding-prompt.md`
- Repair iteration: `1`
- Repair ID/path: `repair-001` / `docs/02-construction/implementation/UC-005/sub-prompts/repair-001.md`
- Category / trigger: `security` / `security_review`
- Requested model: `gpt-5.6-sol`, medium, standard; effective telemetry unavailable
- Error evidence: `HttpExceptionFilter.logCatalogSecurityEvent` recognizes only exact `/api/v1/products`, so `/api/v1/products/:slug` validation, not-found and service failures emit no bounded structured catalog event.
- Error fingerprint: `uc005-detail-route-missing-from-structured-security-log-family`
- Unmet requirements: `SR-UC-005-A09-01`, `SR-UC-005-A09-02`, `SR-UC-005-A09-03`
- Source revision before repair: `finalsource_sha256:78939639604158cd13273771eac99fbad5f40146e6969a3493f6136de04ffaee`
- Timing start: `2026-10-25T12:21:44.658+07:00` / `1792905704659`

## Objective

Extend only the fixed route-family classification so every UC-005 detail rejection/failure emits the existing bounded structured event. Never log the slug, query, URL, exception, message, payload or database detail.

## Boundaries

- Preserve response/API behavior and the approved schema.
- Keep the existing fixed event and method/status allowlists.
- Do not add a new logger, endpoint, dependency, test or test case.
- Change only the smallest relevant exception-filter branch.

## Required completion

Inspect the resulting log arguments and confirm that dynamic product paths select only the constant `product_detail` label while untrusted path text remains excluded. Record repair timing and update only current security assessments; preserve immutable first-pass results.
