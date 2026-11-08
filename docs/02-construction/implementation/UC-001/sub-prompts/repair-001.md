# repair-001

Repair the evidenced backend TypeScript compile defect `TS7016: Could not find a declaration file for module 'bcrypt'` at `finalsource/be/src/modules/auth/auth.service.ts:3`.

Add the smallest local type boundary needed for the existing bcrypt `hash` call so strict NestJS compilation can type-check without changing runtime dependencies, password behavior, public API, approved schema, or any unrelated code. Keep the bcrypt cost and invocation unchanged. Do not create or run tests. Re-run the Docker backend build and verify that this exact TS7016 fingerprint is absent; other independent diagnostics are outside this repair.
