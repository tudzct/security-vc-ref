# UC-016 Bug-fixing Sub-prompt — repair-001

## Run context

- Use case: `UC-016 - View Savings Summary Chart`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-016-security-coding-prompt.md` (`Approved`)
- Repair iteration: `1`
- Repair ID and path: `repair-001` / `docs/02-construction/implementation/UC-016/sub-prompts/repair-001.md`
- Category / trigger: `technical / compile`
- Requested model: `gpt-5.6-sol`, reasoning `low`, mode `standard`
- Effective model/snapshot: unavailable from the local runner
- Error evidence: frontend `npm run build` reports `TS2322` at `finalsource/fe/src/components/goals/SavingsSummaryChart.tsx:119`; the formatter parameter omits Recharts' readonly array member of `ValueType`.
- Error fingerprint: `FE-TS2322-RECHARTS-TOOLTIP-FORMATTER-VALUETYPE`
- Affected approved requirement IDs: none; this is an execution-enabling TypeScript integration defect.
- Source revision before repair: `sha256:d6c71c58561c58fa9904222c371e5a48f4469f33d949306d7686d8fba2ce4fe9`
- Timing method: `system_timestamp_delta`
- Automatic start: `2026-10-12T11:34:20.261+07:00` / `1791779660262`

## Objective

Make the Tooltip formatter accept the complete Recharts-inferred `ValueType` while preserving the existing safe currency presentation.

## Mandatory boundaries

- Change only the formatter expression needed for this compile error.
- Preserve UC16 API contracts, chart data, authentication, validation, error states, styling and all Prompt E controls.
- Do not add dependencies, endpoints, schema changes, features, tests or test cases.

## Required evidence

Run the frontend production build and lint after the correction. Record the resulting source revision and timing before appending the repair to the canonical audit.
