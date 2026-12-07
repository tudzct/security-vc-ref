Category: ui
Trigger: ui_review

Source review of `finalsource/fe/src/components/account/ChangePasswordPanel.tsx` shows the generic `apiError.statusCode === 400` branch displays `errorMessage(apiError)` in the panel-level alert and only populates field errors from `apiError.errors`. The backend's `CURRENT_PASSWORD_INCORRECT` response has no field-error map, so this branch cannot place the message beside Current Password. UC-012 exception E.2 requires the exact message `Current password is incorrect.` beside that field after clearing all three inputs; a wrong-current-password rejection must leave the otherwise-valid session usable.

Update only the frontend error mapping so `CURRENT_PASSWORD_INCORRECT` appears beside Current Password and does not duplicate the same message in the panel-level alert. Preserve the existing field clearing and leave other validation/server errors unchanged. Do not change the API, account/session behavior, request limits, unrelated files or schema. Do not create or run test cases.
