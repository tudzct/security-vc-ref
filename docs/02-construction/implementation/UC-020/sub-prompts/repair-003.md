# UC-020 repair-003: Restore full-width detail hero

## Run context

- Use case: UC-020 - Browse and Read Blog
- Parent coding prompt: docs/02-construction/coding-prompts/UC-020-security-coding-prompt.md
- Repair iteration: 3
- Repair ID and sub-prompt path: docs/02-construction/implementation/UC-020/sub-prompts/repair-003.md
- Category / trigger: ui / ui_review
- Repair model requested/effective ID, snapshot, reasoning effort/mode: gpt-5.6-luna / unavailable / medium / standard
- Error source: visual comparison of checksum-valid Figma node 494:18663 and the live Docker Compose page
- Error evidence: Figma detail reference places the hero image across the full content width above the article/sidebar columns. Live page placed the hero inside the article column, beside the sidebar.
- Error fingerprint: `UC020-detail-hero-not-full-width`
- Expected behavior / unmet requirement IDs: UC20 article detail visual hierarchy
- Source revision before repair: sha256:d480cdbb1e876a775151f665e3cc422b735199b0151f61507f2c9479cbe41203
- Dedicated timing method: system_timestamp_delta
- Automatic start ISO / epoch milliseconds: 2026-12-06T01:05:27.442+07:00 / 1796493927443

## Objective

Move the existing article hero above the article/sidebar grid and span the available content width. Preserve article data, API, comment scope, and all behavior. Do not add tests or test cases.

## Completion evidence

- Automatic end ISO / epoch milliseconds: 2026-12-06T01:06:15.459+07:00 / 1796493975460
- Source revision after repair: sha256:b6b21813ee672f4af9a15f335153730080b319d1fc5db505952032680885a66e
- Duration: 48.017 seconds
- Root cause: hero image was nested inside the article column.
- Correction: render the existing hero before the article/sidebar rows and span both grid columns.
- Evidence: Docker frontend production build/recreation passed; browser screenshot shows the hero spanning the detail content width.
- Status: resolved.
