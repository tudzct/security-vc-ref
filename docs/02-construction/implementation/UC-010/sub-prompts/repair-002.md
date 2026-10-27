# Bug-fixing Sub-prompt: repair-002

## Run context

- Use case: `UC-010 - Compare Products`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-010-security-coding-prompt.md`
- Repair iteration: `2`
- Repair ID and sub-prompt path: `repair-002 / docs/02-construction/implementation/UC-010/sub-prompts/repair-002.md`
- Category / trigger: `TECHNICAL / LINT`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / unavailable / medium / standard`
- Error source: `Docker frontend lint`
- Error evidence: `ComparisonContext.tsx:80:17 react-refresh/only-export-components warning; lint is configured with --max-warnings 0.`
- Error fingerprint: `frontend-react-refresh-comparison-context-mixed-exports`
- Expected behavior / unmet requirement IDs: `Keep Fast Refresh-compatible component modules without changing comparison behavior; no SR is directly affected.`
- Source revision before repair: `sha256:41566b13499cfb0fc212d9b89b4040520c8f1da771af44305bd24923da99f631`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-27T08:03:18.249+07:00 / 1793062998249`

## Objective

Move the comparison context value and hook into a non-component TypeScript module so `ComparisonContext.tsx` exports only the provider component.

## Mandatory boundaries

- Preserve all comparison state, API calls, UI behavior and public routes.
- Change only UC-010 comparison context imports/exports.
- Do not address unrelated historical lint findings.
- Do not add dependencies, features, tests or test cases.

## Required completion

Re-run the frontend lint in an isolated Docker copy, confirm the UC-010 warning is absent, rebuild/start Compose, and append repair telemetry to the canonical audit.
