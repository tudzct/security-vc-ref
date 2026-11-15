# repair-001 — Preserve validated DTO narrowing across the transaction callback

Fix the evidenced backend compile failure `TS18048: 'validation.dto' is possibly 'undefined'` in `AuthService.changePassword`.

The validation guard already rejects a missing DTO before the transaction. Bind the validated DTO to a local constant immediately after that guard and use the local value for hashing and current-password comparison so TypeScript preserves the narrowing inside the asynchronous transaction callback.

Keep the change limited to this compile defect. Do not change the UC-012 API contract, validation rules, transaction ordering, persistence schema, rate limits, frontend behavior, or any unrelated source. Rebuild the backend Docker target to confirm the original compiler error is resolved. Do not create or run tests.
