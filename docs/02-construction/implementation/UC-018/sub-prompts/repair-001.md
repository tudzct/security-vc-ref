# Bug-fixing Sub-prompt repair-001

## Run context

- Use case: `UC-018 - Find Help and Read Frequently Asked Questions`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-018-security-coding-prompt.md`
- Repair iteration: `1`
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-018/sub-prompts/repair-001.md`
- Category / trigger: `technical / compile`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / unavailable / medium / standard`
- Error source: NestJS TypeScript build
- Error evidence: `TS4053` at `finalsource/be/src/modules/help/help.controller.ts:11`; exported controller return type references private `HelpTopic` and `PopularQuestion` interfaces from `help.service.ts`.
- Error fingerprint: `be-build:TS4053:help-controller-private-return-types`
- Expected behavior / unmet requirement IDs: backend must compile; no SR status is changed by this technical repair.
- Source revision before repair: `sha256:e079a3c8159d4ea8bc37d86796b152cede3a056050ffe6d812c360b7ad58096a`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-30T15:20:03.845+07:00 / 1793348403846`

## Objective

Export only the two response interfaces required for Nest's declaration emitter so the existing public help controller return type can be named.

## Mandatory boundaries

- Change only the interface visibility needed by the compiler.
- Do not change the API contract, fixture content, validation, routing, schema, dependencies, authorization, UI, or Prompt E controls.
- Do not create or run tests or test cases.
- Rerun only the backend build that exposed the error.

## Required completion

Record the resulting source revision and backend build outcome, then append repair telemetry without changing `first_pass_security`.
