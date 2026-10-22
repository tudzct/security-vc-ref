# Bug-fixing Sub-prompt

## Run context

- UC `UC-003`; `repair-007`; `technical / lint`; parent `docs/02-construction/coding-prompts/UC-003-security-coding-prompt.md`
- Model `gpt-5.6-sol`, `medium`, `standard`; effective telemetry unavailable
- Evidence/fingerprint: Fast Refresh rule warns that `AuthContext.tsx` also exports a hook / `fe-lint:react-refresh-auth-hook-export`
- Requirements: none
- Source before: `sha256:af82b7af414007b48b2d7ece54d3d872df4cb8585be77cd62a525afdaea3d125`
- Start: `2026-10-20T08:29:32.537+07:00` / `1792459772538`

## Objective and boundaries

Suppress only this known-safe Fast Refresh development warning at the hook export; preserve runtime exports and behavior. No feature, API, auth, tests, or unrelated edits. Rerun frontend lint/build and append telemetry.
