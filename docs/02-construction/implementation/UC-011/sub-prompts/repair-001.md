# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-011 - Manage account profile`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-011-security-coding-prompt.md / sha256:81e325dc64b28ca5e4990cd54363e6fbd34f4d0d1bae5297bb04ab824599f8fb`
- Repair iteration: `1`
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-011/sub-prompts/repair-001.md`
- Category / trigger: `technical / compile`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / unavailable / medium / standard`
- Error source: `Docker frontend TypeScript compile`
- Error evidence: `AccountSettingsPage.tsx:202 TS2339: optional properties to and active do not exist on every inferred union member of sidebarItems.`
- Error fingerprint: `typescript:TS2339:AccountSettingsPage:sidebarItems.optional-to-active`
- Expected behavior / unmet requirement IDs: `The approved UC-011 frontend must compile; no frozen SR is being rescored by this technical repair.`
- Source revision before repair: `sha256:81e325dc64b28ca5e4990cd54363e6fbd34f4d0d1bae5297bb04ab824599f8fb`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-27T13:20:12.131+07:00 / 1793082012131`

## Objective

Fix only the evidenced sidebar item typing error so the existing account-settings UI can compile without changing its behavior.

## Mandatory boundaries

- Add only the explicit shared item type needed to represent optional route and active fields.
- Do not change navigation labels, destinations, disabled states, UI design, API contracts, schema, authorization, validation, or Prompt E controls.
- Do not create or run tests or test cases.

## Required completion

Rerun the Docker frontend build that exposed the error, then the backend build that was canceled by the parallel failure. Capture the automatic end timestamp and append repair telemetry to the canonical audit.
