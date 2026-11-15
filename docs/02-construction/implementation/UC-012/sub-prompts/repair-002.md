# repair-002 — Narrow the transaction error before throwing

Fix the UC-012 lint error `@typescript-eslint/only-throw-error` in the new `AuthService.changePassword` transaction outcome branch.

Before throwing `outcome.error`, narrow it with `instanceof Error`. If the branch ever contains a non-Error value, map it to the existing internal auth error instead of throwing an unknown value.

Change only the new UC-012 branch. Do not modify the pre-existing equivalent lint finding in `resetPassword` or any other baseline lint errors. Preserve the password-change API, transaction, validation, rate-limit and UI behavior. Re-run the backend lint command and verify that the UC-012 finding is removed while baseline findings remain separately recorded. Do not create or run tests.
