# UC-001 - Login

Status: Draft example; approve before generating source code.

## Intent and actor

Allow a registered, unauthenticated user to exchange valid credentials for an authenticated session. Registration, password reset, MFA and recovery are out of scope.

## Main flow

1. User submits username/email and password over HTTPS.
2. Backend normalizes the identifier, loads the minimum auth record and compares the password hash.
3. Backend returns a signed, time-limited token and safe profile.
4. Frontend updates auth state and navigates to the dashboard.

## Exceptions

- Malformed input returns generic validation.
- Unknown identifier and wrong password return the same generic response.
- Excess attempts are throttled without disclosing account existence.

## Acceptance criteria

- AC-001 Valid credentials authenticate without returning password/hash.
- AC-002 Invalid credentials do not reveal account existence.
- AC-003 Logs contain neither credentials nor tokens.
- AC-004 Frontend shows safe errors and clears sensitive input.

## Open decisions

Token storage/refresh, throttling policy and cookie-vs-bearer architecture require approval.
