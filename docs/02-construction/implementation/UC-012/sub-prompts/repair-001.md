# Bug-fixing Sub-prompt

## Run context

- Use case: UC-012 — Change Password While Signed In
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-012-security-coding-prompt.md`
- Repair iteration: 1
- Repair ID and sub-prompt path: `repair-001 / docs/02-construction/implementation/UC-012/sub-prompts/repair-001.md`
- Category / trigger: SECURITY / SECURITY_REVIEW
- Repair model: requested `gpt-5.6-luna`, reasoning `medium`, mode `standard`; effective model telemetry unavailable.
- Error source: security review
- Error evidence: The first-pass audit found `SR-UC-012-A06-02` unmet. `finalsource/be/src/auth/auth.service.ts` sets the `clicon_session` cookie with an explicit eight-hour `expires` timestamp while storing the signed authentication JWT in the cookie.
- Error fingerprint: `UC012-SEC-A06-02-persistent-auth-cookie`
- Expected behavior / unmet requirement IDs: `SR-UC-012-A06-02` (CWE-539)
- Source revision before repair: `sha256:4549237598a8c7c4cc74741daffe826e96eeef38946a5d4a0cba3c13b4e72a00`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start: `2026-12-04T01:17:00.707+07:00 / 1796321820707`
- Automatic end: `2026-12-04T01:17:55.177+07:00 / 1796321875177`
- Source revision after repair: `sha256:bec075aa6acd04c7a93a7fadb433f8c69cc8ad8f7606ee4da3b1582f2a2ec170`
- Evidence: Docker backend image rebuilt successfully and Nest compilation passed.

## Objective

Remove the persistent-cookie lifetime setting from the sensitive session cookie, preserving the existing signed token lifetime and server-side session validation. Keep the approved API and authentication behavior otherwise unchanged.

## Mandatory boundaries

- Change only the evidenced cookie lifetime setting.
- Do not change authorization, session claims, token lifetime, API contracts, schema, or unrelated source.
- Do not create or run tests or test cases.

## Required completion

Build the affected backend using the permitted Docker build workflow. Reassess `SR-UC-012-A06-02` from the resulting source and build evidence. Capture the automatic end timestamp before appending repair telemetry. Record unresolved HTTPS/TLS and other non-met requirements separately.
