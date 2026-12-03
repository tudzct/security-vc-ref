# Bug-fixing Sub-prompt — repair-003

## Run context

- Use case: UC-010 — Compare Products
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-010-security-coding-prompt.md` (Approved)
- Repair iteration: 3
- Repair ID and sub-prompt path: `repair-003 / docs/02-construction/implementation/UC-010/sub-prompts/repair-003.md`
- Category / trigger: UI / UI_REVIEW
- Model requested: `gpt-5.6-luna`, reasoning effort `medium`, mode `standard`; effective model telemetry unavailable
- Error source: natural-viewport Docker runtime screenshot compared with the frozen UC-10 Figma node
- Error evidence: The wishlist button rendered as an empty bordered square; the imported `bbc7f.svg` contains a white heart stroke on a white button background.
- Error fingerprint: `comparison-wishlist-heart-white-on-white`
- Expected behavior / unmet requirement IDs: The Figma comparison column shows a visible orange outline heart beside each cart action; no direct SR is repaired by this UI correction.
- Source revision before repair: `sha256:ccf9759d89095240f5fcd2cf639cec99d2ed48a268cfba98f7a0348f319930af`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-03T15:18:21.040+07:00` / `1796285901041`

## Objective

Use the UC-10 frozen orange heart-outline asset already present in the dataset for the comparison wishlist action.

## Mandatory boundaries

- Change only the heart icon import in `ComparePage.tsx` to the corresponding orange outline asset `ef352.svg`.
- Preserve the button, membership state, click behavior, and disabled conditions.
- Do not add tests or test cases.
