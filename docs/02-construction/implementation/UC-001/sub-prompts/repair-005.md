# repair-005 — Remove unused symbols blocking source checks

- UC/run: `UC-001` / `UC-001-LUNA-MEDIUM-R1`
- Category / trigger: `technical` / `compile`
- Affected security requirement IDs: none
- Requested model: `gpt-5.6-luna`, medium, standard
- Source revision before repair: `sha256:74575067b61845ee29c2b3c8ab60d8dbfcf469f1e8d45220c66c452993568a1c`

## Evidence and defect

Source review found an unused `HomePage` import after the root route became a redirect, and an unused `normalizeCode` helper in `AuthService`. The frontend TypeScript project enables `noUnusedLocals`; these declarations can fail source checks.

## Bounded correction

Remove only the unused import and helper. Do not change route behavior or registration logic.

## Non-goals

Do not install packages or run tests. Docker build/lint remains unavailable while the daemon is inaccessible.
