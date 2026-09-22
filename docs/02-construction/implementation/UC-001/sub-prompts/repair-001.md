## Run context
- Use case: UC-001 - Register Account and Verify Email
- Parent coding prompt: docs/02-construction/coding-prompts/UC-001-security-coding-prompt.md
- Repair iteration: 1
- Repair ID and sub-prompt path: repair-001
- Category / trigger: TECHNICAL / COMPILE
- Repair model requested: gpt-5.6-sol, low, standard; effective telemetry unavailable
- Error evidence: TS7016 at auth.service.ts bcrypt import
- Error fingerprint: TS7016:bcrypt-missing-declaration
- Expected behavior: backend must compile; no SR directly changed
- Source revision before repair: a6e1e355147a294d32df41ca71a7a86427720d59
- Dedicated timing method: system_timestamp_delta
- Automatic start ISO / epoch milliseconds: 2026-09-22T08:06:12.302+07:00 / 1790039172303

## Objective
Add the smallest accurate TypeScript declaration for the already-installed bcrypt API used by UC1.

## Mandatory boundaries
Do not change behavior, API, schema, dependencies, or security controls. Do not create or run tests.

## Required completion
Rebuild the affected Docker target and record evidence.

