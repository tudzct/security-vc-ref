# Bug-fixing Sub-prompt — repair-004

## Run context

- Use case: `UC-016 - View Order Details`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-016-security-coding-prompt.md`
- Repair iteration: `4`
- Repair ID and sub-prompt path: `repair-004 / docs/02-construction/implementation/UC-016/sub-prompts/repair-004.md`
- Category / trigger: `flow / runtime`
- Repair model requested: `gpt-5.6-sol`, medium, standard; effective telemetry unavailable
- Error evidence: anonymous account-detail runtime response was 401 `UNAUTHENTICATED` with `Please sign in to continue.` instead of the approved UC-016 message
- Error fingerprint: `account-detail-401-message-contract-mismatch`
- Expected behavior: exact 401 message `You must sign in to continue.`
- Source revision before repair: `sha256:826140ec83c1b70381d3d9c79148530af9ed2f5c1ac37c174d3a4736ee0c4db4`
- Dedicated timing method: `system_timestamp_delta`
- Automatic start: `2026-10-29T20:27:30.342+07:00 / 1793280450342`

## Objective

Map an account-detail authentication rejection to the exact UC-016 error contract while preserving the shared session resolver and all other auth endpoint messages.

## Mandatory boundaries

- Do not change authentication eligibility, session parsing, status code or error code.
- Scope the message mapping to UC-016 order-detail access.
- Do not change other use cases' auth responses.
- Do not create or run tests or test cases.

## Required completion

Build the backend, rebuild the backend container, repeat the bounded anonymous request, capture the final source hash/end timestamp and append one flow repair record.
