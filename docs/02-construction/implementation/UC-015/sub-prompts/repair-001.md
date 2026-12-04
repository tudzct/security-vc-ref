# Bug-fixing Sub-prompt: repair-001

## Run context

- Use case: UC-015 — View Account Order History
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-015-security-coding-prompt.md`
- Repair iteration: 1
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-015/sub-prompts/repair-001.md`
- Category / trigger: technical / compile
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-luna` / unavailable / medium / standard
- Error source: compile
- Error evidence: FE `npm run build` failed at `src/components/layout/AppShell.tsx(137,1279)` with `TS1381: Unexpected token` in the newly extended account breadcrumb conditional. BE `npm run build` passed.
- Error fingerprint: `typescript:TS1381:AppShell-Breadcrumb-conditional`
- Expected behavior / unmet requirement IDs: Preserve the existing breadcrumb branches and render the dashboard parent crumb for `/account/orders`; no frozen SR is directly targeted.
- Source revision before repair: `sha256:9316d605a4be85bfb121dd7ab8e769771eaa6e702053f6778b2b1271dfa0303e`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-12-04T10:24:18.785+07:00 / 1796354658786`

## Objective

Fix only the TS1381 compile error by making the existing breadcrumb branch syntactically valid. Preserve the approved UI behavior, API, schema and security controls.

## Mandatory boundaries

- Root cause: the deeply nested JSX ternary in `Breadcrumb` has malformed fragment/conditional delimiters.
- Make the smallest coherent change in `finalsource/fe/src/components/layout/AppShell.tsx`.
- Do not change business behavior, routing, APIs, database schema, authentication/authorization, design scope or unrelated UI.
- Do not add tests or test cases. Rerun the FE build that exposed the failure.

## Required completion

Record the exact post-repair source revision and FE build result; retain unresolved first-pass security result SEC-A09-03 for a separately scoped security repair. Append this invocation's timing, model/token telemetry and before/after evidence to the canonical run audit.
