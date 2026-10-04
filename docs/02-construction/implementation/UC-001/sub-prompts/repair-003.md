# Bug-fixing Sub-prompt — repair-003

## Run context

- Use case: `UC-001 - Login`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md`
- Repair ID: `repair-003`
- Category / trigger: `technical / lint`
- Requested model: `gpt-5.6-sol`, effort `low`, mode `standard`; effective telemetry unavailable
- Error evidence: frontend ESLint reports `react-refresh/only-export-components` for `AuthContext.tsx` because it exports both `AuthProvider` and `useAuth`; warnings fail under `--max-warnings 0`.
- Error fingerprint: `FE-ESLINT-REACT-REFRESH-AUTH-CONTEXT-EXPORT`
- Affected requirement IDs: none; this is an execution-enabling lint repair.
- Source revision before repair: `sha256:d56cfe9f814512626554a49b698e9732876ba98d769ec804e02205e5b067db16`
- Timing method: `system_timestamp_delta`
- Automatic start: `2026-10-05T00:53:23.455+07:00` / `1791136403455`

## Objective

Move the non-component auth context contract and hook into a dedicated module so the provider file exports only a component.

## Mandatory boundaries

- Preserve auth state, token-storage semantics, public UI behavior and imports' runtime behavior.
- Do not suppress lint, change ESLint configuration, add dependencies, or create/run tests.
- Rerun only the frontend lint command that exposed the error.

## Required completion

Record the minimal file split, resulting source revision, lint evidence, dedicated end timestamp and repair telemetry while preserving `first_pass_security` unchanged.
