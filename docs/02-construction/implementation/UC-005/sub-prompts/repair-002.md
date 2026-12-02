## Run context

- Use case: UC-005 — View Product Details
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-005-security-coding-prompt.md`
- Repair iteration: 2
- Repair ID and sub-prompt path: `repair-002 / docs/02-construction/implementation/UC-005/sub-prompts/repair-002.md`
- Category / trigger: technical / lint
- Repair model requested/effective ID, snapshot, reasoning effort/mode: requested `gpt-5.6-luna`, medium, standard; effective telemetry unavailable
- Error source: `npm run lint` in `finalsource/be`
- Error evidence: `product-details.service.ts:145` reports unused `_groupKey` and `_displayOrder`; line 257 reports unused `field` parameter.
- Error fingerprint: `UC005-BE-ESLINT-UNUSED-DESTRUCTURED-FIELDS-AND-PARAMETER`
- Expected behavior / unmet requirement IDs: retain behavior; no security SR is directly repaired
- Source revision before repair: `sha256:c025830734d1e751d860c8d3fb2b5bc46dc744a7ce41fcb8504857629f423166`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-02T16:42:55.008+07:00 / 1796204575008`

## Objective

Correct only the three unused-code lint findings in the new product details service. Preserve recommendation output and numeric validation behavior.

## Mandatory boundaries

- Do not modify baseline modules that also reported lint errors.
- No business, API, schema, authorization or UI behavior changes.
- Do not create or run tests/test cases.
