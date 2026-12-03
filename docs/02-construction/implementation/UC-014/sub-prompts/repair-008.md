# Bug-fixing Sub-prompt

## Run context

- Use case: UC-014 - View and Manage Browsing History
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-014-security-coding-prompt.md` (Approved)
- Repair iteration: 8
- Repair ID and sub-prompt path: `repair-008 / docs/02-construction/implementation/UC-014/sub-prompts/repair-008.md`
- Category / trigger: UI / UI_REVIEW
- Error source: immutable UC-014 alternative flow A.1
- Error evidence: The no-match state displayed guidance but no action to clear active search/date filters, while UC-014 A.1 explicitly requires that action.
- Error fingerprint: `UC014_NO_MATCH_STATE_MISSING_CLEAR_FILTER_ACTION`
- Requirement IDs: none (behavioral UI correction)
- Source revision before repair: `sha256:1f751e4c1f8cbc0eae85c6d4502d1be5efb75e7c57785ffc049564ce492e34fa`
- Requested model: Luna Medium (`gpt-5.6-luna`), Medium / Standard; effective telemetry unavailable
- Dedicated timing method: `system_timestamp_delta`
- Automatic start: `2026-12-04T03:17:22.067+07:00 / 1796329042067`

## Objective

Add a keyboard-accessible clear-filters action only to the no-match state; clearing q/date returns to page 1 of the retained history.

## Mandatory boundaries

- Keep active UC-014 unchanged.
- Do not add a Clear history action, delete entries, or change APIs/authorization/schema.
- Do not add dependencies or tests/test cases.

## Required completion

Build FE, run targeted lint, rebuild the Compose frontend, then exercise a no-match filter followed by Clear filters and verify that the unfiltered history returns. Capture the end timestamp after runtime evidence and append one UI repair record.
