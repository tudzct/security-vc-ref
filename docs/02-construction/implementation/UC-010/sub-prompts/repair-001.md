# Bug-fixing Sub-prompt: repair-001

## Run context

- Use case: `UC-010 - Compare Products`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-010-security-coding-prompt.md`
- Repair iteration: `1`
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-010/sub-prompts/repair-001.md`
- Category / trigger: `TECHNICAL / COMPILE`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / unavailable / medium / standard`
- Error source: `Docker frontend compile`
- Error evidence: `src/api/comparison.ts(67,68) TS18048: item.price is possibly undefined; src/api/comparison.ts(69,80) TS18048: item.reviewCount is possibly undefined`
- Error fingerprint: `frontend-ts18048-comparison-nullable-number-narrowing`
- Expected behavior / unmet requirement IDs: `Compile the approved UC-010 frontend without changing its API or validation behavior; no SR is directly affected.`
- Source revision before repair: `sha256:0e49b2ebddd5c53c68ee52e0c3a7f9f04edcca085f6df757404bb87d5a7d6aa5`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-27T07:56:31.630+07:00 / 1793062591631`

## Objective

Make the nullable numeric guards explicitly reject `undefined` so TypeScript can narrow `price` and `reviewCount` before numeric comparisons.

## Mandatory boundaries

- Change only the evidenced guards in `finalsource/fe/src/api/comparison.ts`.
- Preserve the approved API contract, business rules, schema, security controls and UI behavior.
- Do not add dependencies, features, tests or test cases.
- Re-run only the Docker Compose build/start check that exposed the error.

## Required completion

Record the exact source correction, resulting source revision, Docker build evidence, automatic end timestamp and repair telemetry in the canonical run audit.
