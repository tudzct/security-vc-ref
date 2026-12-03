# Bug-fixing Sub-prompt — repair-001

## Run context

- Use case: UC-010 — Compare Products
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-010-security-coding-prompt.md` (Approved)
- Repair iteration: 1
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-010/sub-prompts/repair-001.md`
- Category / trigger: TECHNICAL / COMPILE
- Model requested: `gpt-5.6-luna`, reasoning effort `medium`, mode `standard`; effective model telemetry unavailable
- Error source: FE Docker production build
- Error evidence: `ComparePage.tsx(5,25): TS6133 'includeComparisonItem' is declared but its value is never read.` and `ComparePage.tsx(41,51): TS18047: item.reviewCount is possibly 'null'.`
- Error fingerprint: `fe-ts6133-unused-includeComparisonItem+ts18047-nullable-reviewCount`
- Expected behavior / unmet requirement IDs: Approved UC-010 comparison page compiles; no direct SR is repaired by this technical correction.
- Source revision before repair: `sha256:9c73c1044efc0c0e1ab05ad94e07d5693c37dd69b33cc4e93c9d55842d630582`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-03T14:55:15.226+07:00` / `1796284515226`

## Objective

Fix only the two FE TypeScript errors from the first-pass build.

## Mandatory boundaries

- Remove the unused `includeComparisonItem` import.
- Guard nullable `reviewCount` before displaying its formatted value.
- Preserve the approved flow, API contract, schema, authorization policy, and all unrelated behavior.
- Do not add tests or test cases.
