# Bug-fixing Sub-prompt

## Run context

- Use case: UC-018 - Find Help and Read Frequently Asked Questions
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-018-security-coding-prompt.md`
- Repair iteration: 2
- Repair ID and sub-prompt path: `repair-002 / docs/02-construction/implementation/UC-018/sub-prompts/repair-002.md`
- Category / trigger: FLOW / FLOW_REVIEW
- Repair model requested/effective ID, snapshot, reasoning effort/mode: requested `gpt-5.6-luna`, medium, standard; effective ID/snapshot unknown (runner telemetry unavailable)
- Error source: browser flow inspection of `/faqs?topic=bogus`
- Error evidence: backend returned HTTP 400 with safe validation message, but the rendered error panel offered only Retry. UC-018 E.1 requires a link to unfiltered `/faqs` for invalid filters.
- Error fingerprint: `faq-invalid-filter-ui-missing-unfiltered-route`
- Expected behavior / unmet requirement IDs: UC-018 E.1; no frozen SR is directly repaired.
- Source revision before repair: `sha256:fa923818b426cb83f7453e6b4d49d3d22cc5c9bd70a88ae05a3703043ccc51f0`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-04T15:43:25.797+07:00 / 1796373805797`

## Objective

Expose a direct route to clear invalid FAQ filters while preserving the API's safe validation response and retry behavior for service failures.

## Mandatory boundaries

- Do not alter the immutable UC, API contract, business data, schema, authorization, or the 400 response.
- Distinguish validation errors by the normalized response's `statusCode` only; do not depend on an omitted legacy `code` field.
- Keep the correction in the FAQ error panel in `finalsource/fe/src/pages/help/HelpPages.tsx`.
- Do not add a screen, endpoint, dependency, or feature. Do not create or run tests or test cases.

## Required completion

Rebuild the affected Docker images, verify an invalid filter shows a link to `/faqs` and valid FAQ routes still render, capture the automatic end timestamp, and append one flow repair record through `$audit-generation-metrics`.
