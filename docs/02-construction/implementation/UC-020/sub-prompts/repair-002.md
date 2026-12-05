# UC-020 repair-002: Resolve missing blog icons

## Run context

- Use case: UC-020 - Browse and Read Blog
- Parent coding prompt: docs/02-construction/coding-prompts/UC-020-security-coding-prompt.md
- Repair iteration: 2
- Repair ID and sub-prompt path: docs/02-construction/implementation/UC-020/sub-prompts/repair-002.md
- Category / trigger: ui / runtime
- Repair model requested/effective ID, snapshot, reasoning effort/mode: gpt-5.6-luna / unavailable / medium / standard
- Error source: in-browser runtime screenshot
- Error evidence: Blog list screenshot displayed broken search, author, date and comment icon images. Referenced `/uc020/blog-detail/assets/4b299.svg`, `e28dc.svg`, `50f99.svg`, `d10dc.svg`, and `aaf56.svg` are absent at that path; the verified dataset mappings place them under `assets/context/`.
- Error fingerprint: `UC020-blog-context-svg-path-missing`
- Expected behavior / unmet requirement IDs: render the approved blog UI icon assets; no SR directly targeted
- Source revision before repair: sha256:3515202ce40ac250983c16f3ef8ba6665d66a598f4880a021e3531429099e1a5
- Dedicated timing method: system_timestamp_delta
- Automatic start ISO / epoch milliseconds: 2026-12-06T00:58:57.713+07:00 / 1796493537713

## Objective

Point the blog detail context icons at their existing dataset-backed `/context/` path. Do not change the API, schema, data behavior, or UC source. Do not add tests or test cases.

## Completion evidence

- Automatic end ISO / epoch milliseconds: 2026-12-06T01:00:43.764+07:00 / 1796493643764
- Source revision after repair: sha256:d480cdbb1e876a775151f665e3cc422b735199b0151f61507f2c9479cbe41203
- Duration: 106.051 seconds
- Root cause: blog detail SVG assets were mapped under `assets/context/`, while app paths omitted that segment; the copied source assets had also flattened away the required subdirectory.
- Correction: references now include `/context/` and the mapped context assets were restored from the approved dataset.
- Evidence: Docker frontend build passed; required icon URLs returned HTTP 200; browser screenshots showed icons rendered on blog list and detail views.
- Status: resolved.
