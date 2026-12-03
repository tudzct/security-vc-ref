# Bug-fixing Sub-prompt

## Run context

- Use case: UC-014 - View and Manage Browsing History
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-014-security-coding-prompt.md` (Approved)
- Repair iteration: 1
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-014/sub-prompts/repair-001.md`
- Category / trigger: FLOW / FLOW_REVIEW
- Repair model requested/effective ID, snapshot, reasoning effort/mode: Luna Medium (`gpt-5.6-luna`), effective telemetry unavailable, Medium / Standard
- Error source: FLOW REVIEW
- Error evidence: `finalsource/fe/src/pages/account/BrowsingHistoryPage.tsx` holds q/date only in component state, so reload cannot reconstruct filters and the URL does not represent the current list. `loadPage` closes over payload and is an effect dependency; each successful payload update recreates the callback and starts another page-one load.
- Error fingerprint: `UC014_HISTORY_FILTERS_NOT_URL_SYNCHRONIZED`
- Expected behavior / unmet requirement IDs: Prompt C, q/date route state and page-one reset on filter changes
- Source revision before repair: `sha256:5e946aa9948922652066063e244f21a697c6db915bb0b5a2155bf9ce20cb2984`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-04T02:45:02.983+07:00 / 1796327102983`

## Objective

Keep search and UTC date filters in the route query string; reconstruct them after reload and reload page one when they change. Keep the page-load callback stable across successful responses.

## Mandatory boundaries

- Preserve the approved API, response fields, history behavior and security controls.
- Do not modify the immutable UC, schema proposal or database migration.
- Do not add clearing/deletion actions, dependencies, routes, or test cases.
- Limit source changes to filter URL state and the fetch callback's state dependency.

## Required completion

Use the route's `q` and `date` parameters as the filter source, retain explicit submit for search and immediate date filtering, and fetch page one after route-filter changes. Preserve the captured first-pass audit unchanged, capture the repair end timestamp after the correction and permitted evidence, then append a single repair record and update audit metrics.
