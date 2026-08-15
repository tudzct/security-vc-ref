# Bug-fixing Sub-prompt — repair-002

## Run context

- Use case: `UC-001 - Login`
- Parent prompt: `docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md`
- Category/trigger: `flow / flow_review`
- Evidence: immutable UC main flow requires a Login trigger on Homepage and Logout after success; `HomePage`/`AppShell` expose neither, while only `/login` exists.
- Figma boundary: frozen node `137:7477` covers Login page only; it supplies no Homepage Login/Logout component.
- Researcher QA: approved adding Login to the existing AppShell header, replacing it with Logout after success, clearing session on Logout and returning Home.
- Metrics decision: researcher explicitly accepts that `repair-002` counts as one additional bug-fixing sub-prompt and contributes its full timing/token telemetry to aggregate repair and whole-UC metrics.
- Error fingerprint: `frontend:flow:homepage-login-logout-trigger-missing`
- Requirement IDs: `UC-001-MF-01`, `UC-001-MF-07`
- Source revision before: `sha256:baa315269ca44ac2ec1ca906f802a0944e56098e314e372028e92fedf5ffea6d`
- Timing: `system_timestamp_delta`; start `2026-08-15T17:42:35.573+07:00` / `1786790555574`.
- Model: requested `gpt-5.6-sol`, low, standard; effective telemetry unavailable.

## Objective and boundaries

Implement only the researcher-approved Homepage Login/Logout mapping using the existing AppShell. Do not modify the immutable UC/Figma dataset, invent another screen, change backend/API/schema/security policy, add dependencies, or create/run tests.

## Outcome

- Added the approved Login/Logout header mapping and explicit token/user-state cleanup.
- Frontend build and lint exited 0.
- Source revision after: `sha256:0c297f8a135de75a57f984ee28d87e5861d3922de93b80bbcd9788f02a873cd7`.
- End: `2026-08-15T17:43:09.499+07:00` / `1786790589499`; duration `33.925` seconds.
- Status: `resolved`; runtime verification remains pending.
