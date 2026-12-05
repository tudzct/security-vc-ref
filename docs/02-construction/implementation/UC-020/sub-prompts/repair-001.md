# UC-020 repair-001: Fix body-block narrowing

## Run context

- Use case: UC-020 - Browse and Read Blog
- Parent coding prompt: docs/02-construction/coding-prompts/UC-020-security-coding-prompt.md
- Repair iteration: 1
- Repair ID and sub-prompt path: docs/02-construction/implementation/UC-020/sub-prompts/repair-001.md
- Category / trigger: technical / compile
- Repair model requested/effective ID, snapshot, reasoning effort/mode: gpt-5.6-luna / unavailable / medium / standard
- Error source: Docker Compose FE production build
- Error evidence: TypeScript reports `block.url`, `block.alt`, and `block.caption` unavailable because the remaining union contains both list and image shapes after quote narrowing (`finalsource/fe/src/pages/blog/BlogPages.tsx:285`).
- Error fingerprint: `TS2339-blog-body-block-image-fields-not-narrowed`
- Expected behavior / unmet requirement IDs: preserve approved article body block rendering; no SR directly targeted
- Source revision before repair: sha256:cf0b348dd6bbd5243a044c53b65166f49508271560bc0072f461c3b554d8c95b
- Dedicated timing method: system_timestamp_delta
- Automatic start ISO / epoch milliseconds: 2026-12-06T00:53:21.454+07:00 / 1796493201454

## Objective

Narrow the final body-block branch to the image variant, changing only the compile error. Keep article rendering contract unchanged.

## Mandatory boundaries

No changes to business rules, API, schema, security scope, or source UC. Do not add tests or test cases.

## Completion evidence

- Automatic end ISO / epoch milliseconds: 2026-12-06T00:54:35.864+07:00 / 1796493275864
- Source revision after repair: sha256:3515202ce40ac250983c16f3ef8ba6665d66a598f4880a021e3531429099e1a5
- Duration: 74.410 seconds
- Root cause: the union tail was not narrowed to the image variant after handling the other block types.
- Correction: explicit image discriminant guard; all blog TypeScript and production builds passed through Docker Compose.
- Status: resolved. No security requirement IDs directly targeted.
