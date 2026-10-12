# Bug-fixing Sub-prompt: repair-001

## Run context

- Use case: `UC-015 - Adjust Goal`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-015-security-coding-prompt.md`
- Repair iteration: `1`
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-015/sub-prompts/repair-001.md`
- Category / trigger: `SECURITY / SECURITY_REVIEW`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `requested gpt-5.6-sol / effective unavailable / low / standard`
- Error source: source-based security review
- Error evidence: `finalsource/be/src/filters/http-exception.filter.ts` logs goal failures only when `request.path === '/api/v1/goals'`; authentication, path-parameter, and DTO failures on `PUT /api/v1/goals/{goalId}` can occur before `GoalsService` logging.
- Error fingerprint: `UC015-SEC-A09-03-PARAMETERIZED-GOAL-ROUTE-LOG-GAP`
- Expected behavior / unmet requirement IDs: `SR-UC-015-A09-03`
- Source revision before repair: `sha256:3cf8eba208edaf6ce7718fb31f76d8906c371f6cfbb6ee1f8c38e6e1403b2c28`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-12T10:41:05.599+07:00 / 1791776465600`

## Objective

Extend the existing fixed-message goals rejection logging condition to cover the parameterized UC15 update route without logging the goal identifier, request body, credentials, or raw error details.

## Mandatory boundaries

- Change only the route-match condition in the centralized exception filter.
- Preserve existing safe error envelopes, authentication/authorization behavior, API contract, database schema, and all unrelated logging.
- Use a fixed log message containing at most the numeric HTTP status.
- Do not add a dependency, endpoint, screen, behavior, test, or test case.
- Rerun backend build and lint only.

## Required completion

The source review must show that both the collection path and a single-segment goal path are covered, with no request values entering the log. Capture the resulting source hash and automatic repair end timestamp before appending audit evidence.

