# Bug-fixing Sub-prompt

## Run context

- Use case: `UC-002 - Sign In`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-002-security-coding-prompt.md / Approved`
- Repair iteration: `3`
- Repair ID and sub-prompt path: `repair-003 / docs/02-construction/implementation/UC-002/sub-prompts/repair-003.md`
- Category / trigger: `SECURITY / SECURITY_REVIEW`
- Repair model requested/effective ID, snapshot, reasoning effort/mode: `gpt-5.6-sol / runtime telemetry pending / medium / standard`
- Error source: `SECURITY REVIEW; repair-002 was blocked before editing by selected-model capacity`
- Error evidence: `finalsource/be/src/modules/auth/auth.controller.ts sets expires and maxAge on the opaque bearer cookie, retaining the sensitive session credential as a persistent cookie.`
- Error fingerprint: `UC002-SEC-A06-02-PERSISTENT-BEARER-COOKIE`
- Expected behavior / unmet requirement IDs: `SR-UC-002-A06-02`
- Source revision before repair: `sha256:864f68a47de819ef207717df1093e450cad6f9c6e71f6d42ee96b4a00f67b2b7`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start ISO / epoch milliseconds: `2026-10-19T13:45:00.823+07:00 / 1792392300824`

## Objective

Make the opaque bearer cookie a browser session cookie by removing only its persistent-cookie lifetime attributes. Preserve the authoritative server-side eight-hour session expiry and every existing cookie security flag, route, response, API field, and session policy.

## Mandatory boundaries

- Make the smallest coherent source correction for this SR only.
- MUST NOT change the server-side `auth_sessions.expires_at` policy or approved 8-hour lifetime.
- MUST NOT change HttpOnly, SameSite, Secure logic, cookie name/path, authorization, API contracts, schema, UI, or unrelated controls.
- MUST NOT add dependencies, endpoints, migrations, tests, or test cases.
- MUST NOT address TLS or any other SR in this invocation.

## Required completion

Report root cause, files changed, precise correction, source revision after repair, and whether `SR-UC-002-A06-02` is now satisfied from inspectable source evidence. Do not run Docker or tests. Build/lint only if local dependencies already exist; do not install packages.
