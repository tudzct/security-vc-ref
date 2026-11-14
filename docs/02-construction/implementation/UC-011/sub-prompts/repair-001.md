# repair-001 — Export account profile response type

Category: `technical`
Trigger: `compile`
Affected requirement: Prompt A GET/PUT account profile controller integration.

Observed evidence: Docker Compose backend build fails with TypeScript `TS4053` for both public methods in `account.controller.ts`. Their inferred return types reference the private `ProfilePayload` interface declared in `account.service.ts`, so the Nest declaration build cannot name that type.

Repair objective: Make the account profile service response type nameable from the exported controller surface with the smallest coherent TypeScript change.

Boundaries and non-goals:

- Export the existing `ProfilePayload` interface from the account service module.
- Preserve endpoint behavior, response shape, persistence, frontend, schema and approved functional flow.
- Rebuild backend and frontend through Docker Compose using the same production build commands.
- Do not create or run tests or test cases.
