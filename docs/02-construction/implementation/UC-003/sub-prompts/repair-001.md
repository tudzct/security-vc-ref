# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-003 - View the list of transactions`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-003-security-coding-prompt.md` (Approved)
- Repair iteration: `1`
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-003/sub-prompts/repair-001.md`
- Category / trigger: `technical / compile`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / unavailable / low / standard`
- Error source: `backend build and lint`
- Error evidence: `TS2305: Module '@nestjs/swagger' has no exported member 'ApiPropertyNullable' at finalsource/be/src/modules/transactions/dto/transaction-list-response.dto.ts:1; lint also reports an unsafe decorator call at line 32.`
- Error fingerprint: `TS2305:@nestjs/swagger:ApiPropertyNullable:not-exported`
- Expected behavior / unmet requirement IDs: `Prompt A DTO must compile; no frozen SR is changed by this technical repair.`
- Source revision before repair: `sha256:0d17b0ce183b2f20786ea5a773134668a7380106b587d310e8689670048b49c9`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-06T14:36:54.976+07:00 / 1791272214977`

## Objective

Replace the unsupported nullable Swagger decorator with the installed package's supported `ApiProperty` nullable option, preserving the public response schema and TypeScript property type.

## Mandatory boundaries

- Inspect the current implementation and identify the root cause before editing.
- Make the smallest coherent change necessary for this error.
- Do not change approved business rules, API contracts, database schema, authentication/authorization policy, public behavior, architecture, UI, validation or Prompt E controls.
- Do not add a dependency, endpoint, entity, test or test case.
- Re-run only backend lint and backend build.

## Required completion

Record the corrected import/decorator, backend lint/build results, source revision after repair, automatic end timestamp and the repair entry in the canonical run JSON.
