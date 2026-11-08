# repair-002

Repair the evidenced backend TypeScript compile defect `TS2322: Type '"email"' is not assignable to type '"ip"'` in the resend limiter request array at `finalsource/be/src/modules/auth/auth.service.ts:153`.

Expose and reuse the existing limiter request type so the array intentionally accepts both IP and email scopes. Make the smallest type-only correction; do not change limiter limits, windows, admission order, public API, approved schema, or runtime behavior. Do not create or run tests. Re-run the Docker backend build and verify that this exact TS2322 fingerprint is absent; other independent diagnostics are outside this repair.
