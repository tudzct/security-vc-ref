# Runtime security decisions

## Session HMAC key lifecycle

`SESSION_HMAC_SECRET` is a dedicated secret for HMAC-SHA-256 digests of opaque browser-session tokens. It must not be reused as `JWT_SECRET`, `LOOKUP_HMAC_SECRET`, `VERIFICATION_HMAC_SECRET`, a database credential, or any other application key.

- Generate at least 32 cryptographically random bytes with an approved secrets manager or operating-system CSPRNG. Supply the value only through the deployment environment; never commit it, bake it into an image, log it, expose it to the frontend, or provide a working default.
- Limit read access to the backend runtime identity and the researchers/operators responsible for the active environment. Record secret-version changes in the environment's protected operational audit trail, not application logs.
- Rotate at a planned interval defined by the deployment owner and immediately after suspected disclosure, unauthorized access, image/environment leakage, or personnel/access-boundary change.
- This UC intentionally supports one active key and one active session per customer. A rotation is a coordinated maintenance action: stop admitting logins, replace the secret, delete all `customer_sessions` rows, restart/redeploy the backend, and then resume traffic. Every existing browser session becomes invalid and users must sign in again.
- Verify health and a new sign-in/session-read flow after rotation. Do not keep the retired key in application configuration after the invalidation step. Revoke access to the old secret version according to the secrets manager's retention policy.
- If compromise is suspected, treat all sessions produced under that key as compromised, perform the same immediate invalidation/rotation procedure, review sanitized authentication security events, and escalate through the research environment's incident process.

The local Compose research runtime demonstrates external secret injection and fail-closed startup validation. Production secret storage, access logging, transport termination and secrets-manager retention remain deployment responsibilities.
