# Bug-fixing Sub-prompt repair-003

## Run context

- Use case: `UC-020 - Browse and Read Blog Articles`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-020-security-coding-prompt.md`
- Repair ID: `repair-003`
- Category / trigger: `technical / lint`
- Requested model: `gpt-5.6-sol`, reasoning `medium`, mode `standard`; effective telemetry unavailable
- Error evidence: frontend ESLint reports `@typescript-eslint/no-unused-expressions` at `BlogListPage.tsx:22:164` for a conditional expression used only for URLSearchParams mutation.
- Error fingerprint: `fe-bloglist-no-unused-expressions-query-mutation`
- Affected requirement IDs: none.
- Source revision before repair: `sha256:4ae08c9ffb5db6768b2586bda6d74a85c352b35a5dfe8f13fa58c54abe4312da`
- Timing method: `system_timestamp_delta`
- Start: `2026-10-30T21:28:47.603+07:00` / `1793370527603`

## Objective

Replace only the lint-invalid conditional side-effect expression with explicit equivalent control flow.

## Boundaries

- Preserve URL filter semantics and page reset behavior exactly.
- Do not change API, UI, schema, or unrelated legacy lint findings.
- Run scoped frontend lint and frontend build only; no tests.
