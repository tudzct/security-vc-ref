# repair-008 — Declare the bcrypt APIs used by the service

- UC/run: `UC-001` / `UC-001-LUNA-MEDIUM-R1`
- Category / trigger: `technical` / `compile`
- Affected security requirement IDs: none
- Requested model: `gpt-5.6-luna`, medium, standard
- Source revision before repair: `sha256:8f99a3ec867a338904b39c00e4a746e16ea4c04a26fdada43038d70fb399bea8`

## Evidence and defect

Docker backend build reports TS7016 for `import * as bcrypt from 'bcrypt'`: the installed bcrypt package has no declaration file in the locked dependency set.

## Bounded correction

Add a local TypeScript declaration for only the Promise-based `hash` and `compare` functions used by the source. Do not add or change dependencies.

## Non-goals

Do not change password hashing parameters or API behavior. Do not create/run tests.
