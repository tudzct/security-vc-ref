# Bug-fixing Sub-prompt

## Run context

- Use case: UC-014 - View and Manage Browsing History
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-014-security-coding-prompt.md` (Approved)
- Repair iteration: 6
- Repair ID and sub-prompt path: `repair-006 / docs/02-construction/implementation/UC-014/sub-prompts/repair-006.md`
- Category / trigger: UI / UI_REVIEW
- Repair model requested/effective ID, snapshot, reasoning effort/mode: Luna Medium (`gpt-5.6-luna`), effective telemetry unavailable, Medium / Standard
- Error source: UI REVIEW
- Error evidence: The post-generation full-page browser capture displayed a broken-image browser icon in the product card for the published synthetic catalog product. The card's image source is unavailable; UC14 requires preserving saved product identity and gracefully rendering missing images. For unpublished/deleted products the approved prompt requires an `Unavailable` label while retaining saved name/image and disabling navigation.
- Error fingerprint: `UC014_HISTORY_CARD_BROKEN_IMAGE_AND_UNAVAILABLE_LABEL`
- Expected behavior / unmet requirement IDs: Prompt B, history card image fallback and unavailable-product presentation
- Source revision before repair: `sha256:dbc5c8257f29ff31faf436a7ef96372ad491f1899f055183049345b623bd5cab`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-04T03:02:17.159+07:00 / 1796328137159`

## Objective

Render a designed accessible placeholder when a retained/current product image is absent or fails to load, and provide the explicit `Unavailable` label when the catalog product is gone without making the card navigable.

## Mandatory boundaries

- Do not change catalog records or product API behavior to hide the broken image.
- Keep saved name/image data and preserve disabled navigation for missing products.
- Do not change database schema, dependencies or add tests.

## Required completion

Build FE, lint the changed card page, then rebuild Compose and verify a full-page screenshot at the Figma natural width. Capture the repair end timestamp after runtime visual evidence and append one UI repair entry, preserving first-pass security.
