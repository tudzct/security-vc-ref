# Bug-fixing Sub-prompt — repair-002

## Run context

- Use case: `UC-001 - Login`
- Parent coding prompt: `docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md`
- Repair ID: `repair-002`
- Category / trigger: `technical / compile`
- Requested model: `gpt-5.6-sol`, effort `low`, mode `standard`; effective telemetry unavailable
- Error evidence: backend `nest build` reports `TS7016` for module `bcrypt` because the installed runtime package has no declaration file.
- Error fingerprint: `BE-TS7016-BCRYPT-DECLARATION`
- Affected requirement IDs: none; this is an execution-enabling type declaration repair.
- Source revision before repair: `sha256:908a1b90a391eb716d4781741bd92d017922e7b6665c0c4458cccfbc443d0989`
- Timing method: `system_timestamp_delta`
- Automatic start: `2026-10-05T00:52:19.355+07:00` / `1791136339356`

## Objective

Add the smallest strict local declaration for only the Promise-based bcrypt `hash` and `compare` APIs already used by UC-001.

## Mandatory boundaries

- Do not add a dependency, weaken TypeScript, introduce `any`, change hashing behavior, or modify unrelated source.
- Do not create or run tests/test cases.
- Rerun the backend build that exposed the error.

## Required completion

Record the local declaration, resulting source revision, backend build evidence, dedicated end timestamp, and repair telemetry while preserving `first_pass_security` unchanged.
