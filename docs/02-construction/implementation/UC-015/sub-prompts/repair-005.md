# Bug-fixing Sub-prompt: UC15 UI Repair 005

## Run context

- Use case: UC-015 — View order history
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-015-security-coding-prompt.md`
- Repair iteration: 5
- Repair ID and sub-prompt path: `repair-005 / docs/02-construction/implementation/UC-015/sub-prompts/repair-005.md`
- Category / trigger: UI / UI_REVIEW
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-luna`, effective telemetry unavailable, medium / standard
- Error source: UI REVIEW
- Error evidence: Authenticated Chrome capture at `/account/orders` showed the account navigation without the ten icons rendered in frozen Figma node `478:10910` (Dashboard, Order History, Track Order, Shopping Cart, Wishlist, Compare, Cards & Address, Browsing History, Setting and Log-out).
- Error fingerprint: `UC15:UI:ACCOUNT-NAVIGATION-ICONS-MISSING`
- Expected behavior / unmet requirement IDs: render the captured sidebar hierarchy and local icon assets from the checksum-valid `clicon-v2-2026-12-01` dataset.
- Source revision before repair: `sha256:f2478b760efcf0b5f6cf4589414c34fcfb2fd5afed8aeb0a6e2103406e583d6b`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start: `2026-12-04T10:54:13.652+07:00` / `1796356453652`

## Objective

Copy the approved local SVGs into the frontend asset pipeline and render all ten icons with the captured 20px size, 24px left inset, 12px icon-to-label gap, 40px row height and 16px vertical navigation padding. Preserve existing route behavior and disabled visual-only controls.

## Boundaries

Do not change UC-015, business behavior, API, schema, authentication, or unrelated UI. Do not invent click behavior for Figma-only controls. Do not create or run tests/test cases.

## Completion

Root cause: the shared account navigation omitted the frame's icon assets. Correction: reuse the ten mapped SVG assets and render them in the existing accessible navigation component. Verify with an allowed Docker Compose frontend production build, then record end timing, source revision, evidence and status in the canonical run audit.
