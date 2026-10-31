# Bug-fixing Sub-prompt repair-004

## Run context

- Use case: `UC-020 - Browse and Read Blog Articles`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-020-security-coding-prompt.md`
- Repair ID: `repair-004`
- Category / trigger: `technical / lint`
- Requested model: `gpt-5.6-sol`, reasoning `medium`, mode `standard`; effective telemetry unavailable
- Error evidence: frontend ESLint reports `react-refresh/only-export-components` at `BlogSidebar.tsx:13` because the component module also exports `formatDate`.
- Error fingerprint: `fe-blogsidebar-fast-refresh-noncomponent-export`
- Affected requirement IDs: none.
- Source revision before repair: `sha256:8d503ae0a2a71054388ccd6299d75640ada65dd2377c6dbe9c58c022599a1482`
- Timing method: `system_timestamp_delta`
- Start: `2026-10-30T21:29:30.648+07:00` / `1793370570649`

## Objective

Move only the shared UTC date formatter to a non-component utility module so the component remains Fast Refresh compatible.

## Boundaries

- Preserve rendered date text and timezone behavior.
- Do not change blog flow, API, UI structure, or unrelated legacy warnings.
- Run lint only on the affected UC-020 frontend files and the frontend build; no tests.
