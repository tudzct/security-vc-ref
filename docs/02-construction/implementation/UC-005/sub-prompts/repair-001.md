## Run context

- Use case: UC-005 — View Product Details
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-005-security-coding-prompt.md`
- Repair iteration: 1
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-005/sub-prompts/repair-001.md`
- Category / trigger: technical / syntax
- Repair model requested/effective ID, snapshot, reasoning effort/mode: requested `gpt-5.6-luna`, medium, standard; effective telemetry unavailable
- Error source: source review; confirm through permitted FE build
- Error evidence: `finalsource/fe/src/pages/product/ProductDetailPage.tsx:114` contains a literal `\n` character sequence followed by a duplicate `const selectedOptions` declaration on the same source line.
- Error fingerprint: `UC005-FE-SYNTAX-LITERAL-BACKSLASH-N-DUPLICATE-SELECTEDOPTIONS`
- Expected behavior / unmet requirement IDs: restore valid TypeScript syntax; no security SR is directly repaired
- Source revision before repair: `sha256:2a30891d351db1ec3ce451cd5e733a1cffeb50698ad1a8f14003ef4e9f108ab1`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-02T16:40:54.203+07:00 / 1796204454203`

## Objective

Remove only the accidental literal sequence and duplicate declaration, preserving one `selectedOptions` state declaration.

## Mandatory boundaries

- No business, API, schema, authorization or UI behavior changes.
- No new files beyond this repair artifact and canonical run audit.
- Do not create or run tests/test cases.
