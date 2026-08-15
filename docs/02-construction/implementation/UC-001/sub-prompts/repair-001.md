# Bug-fixing Sub-prompt — repair-001

## Run context

- Use case: `UC-001 - Login`
- Parent prompt: `docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md`
- Category/trigger: `technical / compile`
- Error evidence: backend `nest build` reports `TS7016` at `src/modules/auth/auth.service.ts:4` because installed `bcrypt` has no declaration file.
- Error fingerprint: `backend:compile:TS7016:bcrypt-missing-declaration`
- Requirement IDs: none; this is an execution-enabling compile repair.
- Source revision before: `sha256:089a01965c408c7190a348eae7f93683b1646d8b68d8a982914404c3acf323cd`
- Timing: `system_timestamp_delta`; start `2026-08-15T17:22:41.403+07:00` / `1786789361404`.
- Repair configuration: `gpt-5.6-sol`, low, standard, from the confirmed run projection; effective telemetry unavailable.

## Objective and boundary

Provide the smallest strict TypeScript declaration for the already-installed bcrypt `compare` API used by UC-001. Do not add/change dependencies, authentication behavior, API, schema, validation, hashing behavior or unrelated source. Rerun only backend build and lint. Do not create or run tests/test cases.

## Outcome

- Root cause: installed `bcrypt` runtime package did not provide a declaration visible to the strict TypeScript build.
- Correction: added `finalsource/be/src/types/bcrypt.d.ts` declaring only the used promise-based `compare` signature.
- Evidence: backend `npm run build` and `npm run lint` both exited 0.
- Source revision after: `sha256:baa315269ca44ac2ec1ca906f802a0944e56098e314e372028e92fedf5ffea6d`.
- End: `2026-08-15T17:23:09.225+07:00` / `1786789389225`; duration `27.821` seconds.
- Status: `resolved`.
