# repair-001 — Export saved-address response contracts

Docker backend compilation fails with TS4053 in `address.controller.ts` because the exported controller methods infer return types containing `SavedAddressSlot` and `SavedAddressValue`, but those interfaces are private to `account.service.ts` and cannot be named in generated declarations.

Make the smallest technical correction: export those two response-contract interfaces from `account.service.ts`. Do not change endpoint behavior, schema, validation, response fields, authorization, ownership, or frontend code. Rebuild the backend Docker target and confirm the TS4053 errors are gone. Do not create or run tests.
