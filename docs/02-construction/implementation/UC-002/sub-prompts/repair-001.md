# repair-001 — Restore backend TypeScript compilation

The Docker backend build for UC-002 fails at source revision `sha256:7928c0ee29b9d3e9d11b6854d139b69acba4c08721fae5950e0810d26e659432` with two compile-contract mismatches:

- `QueryRunner.query` in the installed TypeORM driver declaration accepts no generic argument, and its result cannot be indexed without narrowing.
- The repository-local `bcrypt` declaration exposes `hash` but not the existing package's `compare` function used by sign-in.

Repair the technical compile defect with the smallest coherent change. Remove unsupported query generics, narrow the unknown rollback query result before reading its count, and add the accurate Promise-based `bcrypt.compare` declaration. Preserve the approved migration rollback guard and login behavior. Do not change public API behavior, schema decisions, UI, dependencies, rate-limit policy, or any unrelated source. Do not create or run tests. Re-run only the backend Docker build that exposed the defect.
