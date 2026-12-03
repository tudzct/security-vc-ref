# Bug-fixing Sub-prompt

## Run context

- Use case: UC-014 - View and Manage Browsing History
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-014-security-coding-prompt.md` (Approved)
- Repair iteration: 3
- Repair ID and sub-prompt path: `repair-003 / docs/02-construction/implementation/UC-014/sub-prompts/repair-003.md`
- Category / trigger: UI / UI_REVIEW
- Repair model requested/effective ID, snapshot, reasoning effort/mode: Luna Medium (`gpt-5.6-luna`), effective telemetry unavailable, Medium / Standard
- Error source: UI REVIEW
- Error evidence: Approved Prompt B requires a displayed `DD/MM/YYYY` date converted to API `YYYY-MM-DD`, visible UTC date semantics, and no clear/delete controls. The current page uses the browser-locale native date field, has no visible UTC note and renders a Clear filters action.
- Error fingerprint: `UC014_HISTORY_DATE_FORMAT_AND_UTC_LABEL`
- Expected behavior / unmet requirement IDs: Prompt B, date input and UTC semantics
- Source revision before repair: `sha256:f4720abade68cd7801b2fccfaf92fd5d5b01e7fa40931f9893cd8bb3dbba7586`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-04T02:49:16.078+07:00 / 1796327356078`

## Objective

Render and accept dates in DD/MM/YYYY, validate calendar dates, store valid dates in the route as YYYY-MM-DD for the API, visibly state that dates use UTC, and remove the clear-filter action.

## Mandatory boundaries

- Preserve approved API and backend date semantics.
- Do not add history delete/clear behavior, schema changes, dependencies or test cases.
- Keep q/date route persistence from repair-001.

## Required completion

Verify the FE build and lint for the changed page, then capture a repair end timestamp and append one UI repair entry while preserving first-pass security evidence.
