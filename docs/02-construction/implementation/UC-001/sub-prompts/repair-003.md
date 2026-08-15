# repair-003 — bcrypt TypeScript declaration

- Category/trigger: `technical` / `compile`
- Evidence: `TS7016` and lint unsafe-type errors because installed `bcrypt@6` exposes no TypeScript declaration and `@types/bcrypt` is not in the approved baseline.
- Fingerprint: `TS7016:bcrypt:missing-declaration`
- Source before: `d6a1be61610c4f69de60cd946d65cf3c1da7ad725eca4ae3564165b24cd080f6`
- Model: requested `gpt-5.6-sol`, low, standard; effective telemetry unavailable.
- Start: `2026-08-14T21:48:15.112+07:00` / `1786718895113` ms.

Objective: add the narrow local declaration for only the async `compare` API already used. Do not add/change dependencies, runtime code, API, schema, auth behavior or security requirements. Do not create/run tests.
