# Bug-fixing Sub-prompt

## Run context

- Use case: UC-008 - Track Order
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-008-security-coding-prompt.md` (Approved)
- Repair iteration: 1
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-008/sub-prompts/repair-001.md`
- Category / trigger: UI / UI_REVIEW
- Repair model requested/effective ID, snapshot, reasoning effort/mode: gpt-5.6-luna / effective telemetry unavailable / medium / standard
- Error source: UI review
- Error evidence: Runtime screenshot of `http://localhost:8080/track-order` shows `Track Order` twice in the breadcrumb: once as the current breadcrumb link and again as the current-page title. The duplicate is produced by `Breadcrumb()` in `finalsource/fe/src/components/layout/AppShell.tsx`.
- Error fingerprint: `uc008.ui.breadcrumb.track-order-duplicate`
- Expected behavior / unmet requirement IDs: UC-008 lookup frame breadcrumb; no Prompt E SR directly targeted
- Source revision before repair: `sha256:c2751b9f0ba291d15fa51244158185a1f2a826ebac7b711ab7f7348a649a023e`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-03T11:42:12.518+07:00 / 1796272932519`

## Objective

Remove the duplicate current-page breadcrumb label on `/track-order` while preserving the `Home > Pages > Track Order` hierarchy. Keep the result-route breadcrumb intact.

## Mandatory boundaries

- Inspect the current implementation and identify the root cause before editing.
- Make the smallest coherent change necessary for this error.
- MUST NOT change approved business rules, API contracts, database schema, authentication/authorization policy, public behavior, architecture or unrelated UI unless the parent prompt explicitly requires it.
- MUST NOT invent a new business rule, workflow, screen, endpoint, entity, dependency or security requirement.
- MUST NOT delete, bypass or weaken Prompt E controls or validation to hide the error.
- Preserve already-correct functionality and unrelated user changes.
- If the repair requires a prohibited change or the evidence is insufficient, stop and report the required decision instead of guessing.
- Generate source-code corrections only. Do not create or run tests or test cases.

## Required completion

Report root cause, files changed, precise correction, source revision after repair, unresolved items and whether the breadcrumb now matches the expected hierarchy. Capture this repair's automatic end timestamp after correction and permitted evidence and before audit append.
