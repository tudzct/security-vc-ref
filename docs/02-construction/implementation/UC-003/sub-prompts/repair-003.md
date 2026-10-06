# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-003 - View the list of transactions`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-003-security-coding-prompt.md` (Approved)
- Repair iteration: `3`
- Repair ID and sub-prompt path: `repair-003 / docs/02-construction/implementation/UC-003/sub-prompts/repair-003.md`
- Category / trigger: `flow / flow_review`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / unavailable / unavailable / low / standard`
- Error source: `post-generation Docker browser inspection`
- Error evidence: `After successful registration the authenticated Home page exposes only Logout; there is no sidebar/control that navigates to /transactions. Direct URL navigation works but does not satisfy Main Flow step 1.`
- Error fingerprint: `UC003:main-flow-1:authenticated-sidebar-trigger-missing`
- Expected behavior / unmet requirement IDs: `UC-003 Main Flow 1`
- Source revision before repair: `sha256:5e2264808c78a63228aa835627d14e04ed0b93c027151b76a4b69b68758a071b`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-06T15:33:14.431+07:00 / 1791275594431`

## Objective

Expose a visible authenticated sidebar Transactions control on the Home route that navigates to the existing protected `/transactions` route.

## Mandatory boundaries

- Change only the authenticated AppShell navigation needed for Main Flow step 1.
- Reuse the existing `/transactions` route and authentication state.
- Do not change the transaction API, authorization, schema, response contract, transaction-page visual contract or security controls.
- Do not add another destination, dependency, endpoint, entity, test or test case.
- Re-run only frontend lint/build and the bounded Docker/browser flow checkpoint.

## Required completion

Confirm that an authenticated user can select Transactions from the Home sidebar and reach `/transactions`, then record the resulting empty state and audit telemetry.
