# Bug-fixing Sub-prompt repair-002

## Run context

- Use case: `UC-001 - Login`
- Run: `UC-001-SOL-LOW-R1-NOMFA`
- Category / trigger: `ui / ui_review`
- Requested model: `gpt-5.6-sol`, effort `low`, mode `standard`
- Evidence: runtime screenshot at 1440×1024 has SSIM 0.980426 but the Google logo is a generic text glyph instead of the four exact frozen SVG layers.
- Fingerprint: `frontend:ui:google-logo-not-frozen-asset`
- Source before: `sha256:96691ddfd0e019f7cd49be8243cb7cd1b6528682e453ca293e589ff4eb969ce5`
- Start: `2026-08-18T19:08:53.024+07:00` / `1787054933025`

## Objective

Replace only the generic Google glyph with the four exact local SVG layers from frozen Figma dataset `2026-08-14-002` node `137:7477`.

## Boundaries

- Preserve layout, dimensions, visual-only behavior and all functional login logic.
- Do not change API, schema, authentication policy or add dependencies.
- Do not create or run tests/test cases.

## Evidence required

Frontend lint/build, Docker frontend rebuild, 1440×1024 screenshot, 100% visible-node coverage and SSIM at least 0.90.
