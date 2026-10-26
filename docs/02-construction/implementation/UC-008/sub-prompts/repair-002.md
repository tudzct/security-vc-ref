## Run context

- Use case: `UC-008 - Track Order`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-008-security-coding-prompt.md` (Approved)
- Repair iteration: `2`
- Repair ID and sub-prompt path: `repair-002 / docs/02-construction/implementation/UC-008/sub-prompts/repair-002.md`
- Category / trigger: `UI / UI_REVIEW`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / unavailable / medium / standard`
- Error source: `UI REVIEW`
- Error evidence: `At the natural 1920×1264 lookup viewport, runtime geometry placed the 872px content at x=524; the frozen dataset places it at x=300 inside the 1320px shared shell.`
- Error fingerprint: `UC008-FIGMA-LOOKUP:content-shell-left-offset-524-vs-300`
- Expected behavior / unmet requirement IDs: `UC-008 UI Integration / lookup frame 418:10475`
- Source revision before repair: `sha256:e8326ed6cd6fbcaff1dbc6dae412dadd16e600bc426f7fb5b734e9efbbc2df45`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-26T10:43:20.114+07:00 / 1792986200114`

## Objective

Place the lookup content at the left edge of the shared 1320px desktop shell while preserving its observed 872px two-column form width, spacing, typography, responsive behavior and all functional state.

## Mandatory boundaries

- Change only the lookup page layout CSS.
- Do not change API, state, validation, text, security controls, schema, routes or result-page behavior.
- Preserve the current mobile single-column adaptation.
- Do not create or run tests or test cases.

## Required completion

Rebuild only the frontend, reopen the natural reference viewport and record runtime geometry showing the shell starts at x=300 and the content/form remains 872px wide with two 424px input columns.
