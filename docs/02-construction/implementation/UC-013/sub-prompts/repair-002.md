# repair-002 — Preserve infrastructure failures during first address creation

Static flow review found that `mapAddressFailure` converts every TypeORM `QueryFailedError` raised while `expectedRevision` is `0` into `ADDRESS_CHANGED`. This misreports database outages, permission failures, and other infrastructure errors as optimistic-concurrency conflicts.

Make the smallest technical correction in `account.service.ts`: return `ADDRESS_CHANGED` only when the attempted first creation failed with the MySQL duplicate-entry signal (`ER_DUP_ENTRY` / errno `1062`). Keep other query failures mapped to the existing `503 ADDRESS_SERVICE_UNAVAILABLE` response. Do not change endpoint behavior, schema, validation, authorization, ownership, or frontend code. Rebuild the backend Docker target. Do not create or run tests.
