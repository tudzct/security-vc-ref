# repair-003 — Preserve the UC-012 unauthenticated message

Fix the evidenced UC-012 flow mismatch where the new change-password path reuses UC-02's `Please sign in to continue.` message instead of UC-012's exact HTTP 401 `UNAUTHENTICATED` message: `You must sign in to continue.`

Add a change-password-specific AuthError helper and use it only for the pre-admission session check and transactional session recheck in `AuthService.changePassword`. Do not change the shared UC-02 session/login error message or any other endpoint contract. Preserve the status, code, transaction, rate-limit ordering and frontend behavior. Rebuild the backend Docker target. Do not create or run tests.
