## Run context

- Use case: `UC-014 - Manage Browsing History`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-014-security-coding-prompt.md` (Approved)
- Repair iteration: `1`
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-014/sub-prompts/repair-001.md`
- Category / trigger: `TECHNICAL / COMPILE`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / unavailable / medium / standard`
- Error source: `frontend TypeScript build`
- Error evidence: `TS2339 at BrowsingHistoryPage.tsx:184: sidebar union members without optional to/active properties cannot be accessed uniformly.`
- Error fingerprint: `fe-tsc-TS2339-history-sidebar-optional-properties`
- Expected behavior / unmet requirement IDs: `Prompt B account sidebar; no frozen SR is directly affected`
- Source revision before repair: `sha256:5472783c077ec480d201a5db07d90b55b5c1cc55eefecd3dbcc4a6c1db42b76d`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-28T21:00:38.871+07:00 / 1793196038871`

## Objective

Fix only the evidenced TypeScript union-property error while preserving the same sidebar items, destinations, disabled controls, and active state.

## Mandatory boundaries

- Introduce a narrow typed sidebar-item shape with optional navigation and active fields.
- Do not change UC behavior, API/schema/security controls, styling, dependencies, or unrelated baseline lint findings.
- Do not create or run tests or test cases.

## Required completion

Run the frontend build that exposed the error, capture the resulting source revision and automatic end timestamp, and append repair telemetry to the canonical run audit without changing frozen first-pass results.
