# Bug-fixing Sub-prompt

## Run context

- Use case: UC-018 - Customer Help / Support FAQs
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-018-security-coding-prompt.md`
- Repair iteration: 1
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-018/sub-prompts/repair-001.md`
- Category / trigger: TECHNICAL / COMPILE
- Repair model requested/effective ID, snapshot, reasoning effort/mode: requested `gpt-5.6-luna`, medium, standard; effective ID/snapshot unknown (runner telemetry unavailable)
- Error source: COMPILE (Docker frontend build)
- Error evidence: `HelpPages.tsx` imports missing `../../assets/figma/uc018/help/context/3a90e.svg` and `5acb6.svg`; the frozen copied asset directory contains `3a90b.svg` and `5acb4.svg` instead.
- Error fingerprint: `frontend-build-unresolved-figma-icon-imports-3a90e-5acb6`
- Expected behavior / unmet requirement IDs: none; this is a compile-only repair.
- Source revision before repair: `sha256:f6af8e01369664dffc2c42fee99b33512caed0e1d11edd0d2261f6d444c9fb59` (affected `HelpPages.tsx`)
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-04T15:34:29.866+07:00 / 1796373269867`

## Objective

Fix only the unresolved Figma icon imports and restore the Docker frontend build.

## Mandatory boundaries

- Root cause is a filename typo in two static imports; use the exact corresponding files present in the frozen local Figma asset set.
- Make only the two import path corrections in `finalsource/fe/src/pages/help/HelpPages.tsx`.
- Do not change approved business rules, API contracts, database schema, authentication/authorization policy, public behavior, architecture, unrelated UI, or the immutable UC.
- Do not invent features or requirements. Do not create or run tests or test cases.

## Required completion

Record the source revision after correction, rerun the Docker Compose image build that exposed the error, capture the automatic end timestamp, and append one technical repair record with before/after evidence to the canonical run JSON through `$audit-generation-metrics`.
