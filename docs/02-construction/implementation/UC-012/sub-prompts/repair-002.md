Category: flow
Trigger: flow_review

Source review found that both the frontend `validate()` function and backend `NewPasswordSize` validator check the new-password minimum before checking whether the new password exactly equals the supplied current password. If the current password is shorter than eight characters and is submitted unchanged as the new password, the request reports only a length error instead of the UC-defined field mapping. UC-012 E.1 and the API error contract require an identical new password to map to `newPassword` with `Choose a different new password.`

Update frontend and backend validation ordering so a non-empty new password exactly equal to a non-empty current password yields the specified `newPassword` message even when it also falls below the new-password minimum. Preserve the current-password byte limit, new/confirmation length bounds, exact confirmation match and no-normalization rules for all other inputs. Do not change the public API, request limit, schema, unrelated flows or error messages. Do not create or run test cases.
