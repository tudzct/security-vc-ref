# Bug-fixing Sub-prompt — repair-001

## Run context

- Use case: `UC-017 - Rate Delivered Order`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-017-security-coding-prompt.md`
- Repair iteration: `1`
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-017/sub-prompts/repair-001.md`
- Category / trigger: `technical / lint`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / unavailable / medium / standard`
- Error source: `backend ESLint`
- Error evidence: `create-order-review.dto.ts:10:48 — @typescript-eslint/no-unsafe-return: Unsafe return of a value of type any`
- Error fingerprint: `be-eslint:no-unsafe-return:create-order-review.dto.ts:Transform`
- Expected behavior / unmet requirement IDs: `Build-clean UC implementation; no frozen SR is unmet`
- Source revision before repair: `sha256:bc10eb0bf5a9ae540fbb72659847a5483cfc984b42dda40ac44a5ddce49773a5`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-30T10:10:05.754+07:00 / 1793329805754`

## Objective

Give the class-transformer callback an explicit safe return type so the generated UC-017 DTO passes the configured unsafe-return lint rule without weakening trimming or validation.

## Mandatory boundaries

- Change only the evidenced callback typing in the generated review DTO.
- Preserve rating and feedback validation, trimming behavior, API contracts, schema, authorization, UI, and all frozen Prompt E controls.
- Do not repair unrelated pre-existing lint findings.
- Do not create or run tests or test cases.

## Required completion

Rerun backend lint and the smallest relevant backend build, record the resulting source hash, automatic end timestamp, evidence, and audit telemetry.
