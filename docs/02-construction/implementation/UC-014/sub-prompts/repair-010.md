# Bug-fixing Sub-prompt

## Run context

- Use case: UC-014 - View and Manage Browsing History
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-014-security-coding-prompt.md` (Approved)
- Repair iteration: 10 (UPPER BOUND)
- Repair ID and sub-prompt path: `repair-010 / docs/02-construction/implementation/UC-014/sub-prompts/repair-010.md`
- Category / trigger: Flow / FLOW_REVIEW
- Error source: immutable UC-014 exception flows E.4 and E.5
- Error evidence: A failed Load more request set the page-level error and replaced the loaded product groups, so entries already loaded were hidden and only a full-page retry was offered. A 409 `HISTORY_CHANGED` requires reloading page 1 with the same filters; retrying the stale page/revision would repeat the conflict.
- Error fingerprint: `UC014_LOAD_MORE_FAILURE_HIDES_LOADED_ENTRIES`
- Requirement IDs: none (UC flow correction)
- Source revision before repair: `sha256:6f9453bd6de3a5bea7993e9cda284ffcc693221c5b797f97f468d394cb15ed48`
- Requested model: Luna Medium (`gpt-5.6-luna`), Medium / Standard; effective telemetry unavailable
- Dedicated timing method: `system_timestamp_delta`
- Automatic start: `2026-12-04T03:23:46.043+07:00 / 1796329426044`

## Objective

Keep loaded groups visible after a Load more failure and provide a page-level retry for the next page. When the backend reports `HISTORY_CHANGED`, stop appending and reload page 1 with the same filters.

## Mandatory boundaries

- Keep UC-014 unchanged.
- Do not change pagination, response, ownership, or persistence semantics.
- Do not add dependencies or tests/test cases.

## Required completion

Build FE, run targeted lint, rebuild Compose frontend, and verify loaded cards remain visible with a retry action during a bounded backend outage. Restore backend and verify retry loads the next page. Create a stale-revision conflict through a second authenticated product visit; verify the page stops appending and reloads page 1 with the same filters. This is repair 10; do not start further repairs. Capture the end timestamp after runtime evidence and append the final repair record.
