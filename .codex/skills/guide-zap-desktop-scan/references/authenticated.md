# Authenticated tracks

## BE authenticated

Status: `operational`; forward-tested with ZAP Desktop 2.17.0 against the repository's JSON login and Bearer JWT runtime.

### Approval gate

Before preparing the run, confirm the exact scope, dedicated disposable application user, runtime-only credentials, seeded owned objects, JWT lifetime, and permission for Active Scan to create, modify, or delete that user's disposable data. Never place credentials, JWTs, Authorization headers, full account data, or sensitive bodies in chat, screenshots, receipts, or tracked evidence.

The forward-tested repository contract is:

- Include `http://localhost:3000/api/v1(?:/.*)?`; `/api/auth`, `/docs*`, `/docs-json`, and `/api/health` remain outside the context.
- Authenticate with `POST http://localhost:3000/api/auth/login` and JSON `{"email":"{%username%}","password":"{%password%}"}`.
- Select `email` as the username parameter and `password` as the password parameter.
- Verify every response with logged-in regex `\Q"success":true\E` and logged-out regex `\Q"statusCode":401\E`.
- Use **Header Based Session Management** with `Authorization: Bearer {%json:data.accessToken%}`.
- The default JWT lifetime is 15 minutes when `JWT_EXPIRES_IN` is unset. Confirm the running container value for every run without printing secrets.
- A new login invalidates the application's previous JWT for the same application user. Do not perform unrelated manual logins during the scan.
- There is no refresh-token flow; ZAP must re-authenticate with the context user.

### Forward-tested sequence

1. Start a distinct persistent ZAP session and import `http://localhost:3000/docs-json` without a context, user, credentials, or authorization header.
2. Create `be-authenticated` from the imported `/api/v1` node and replace its include regex with the exact scope above.
3. Through a browser proxied by ZAP, create a dedicated disposable user and seed at least one account, transaction, category, and goal using fake data. Credentials remain runtime-only.
4. Configure **JSON-based Authentication** with the contract above. Leave **URL to GET Login Page** empty; ZAP may make a harmless GET to the POST-only login URL and receive 404 before the successful POST.
5. Configure **Header Based Session Management** using the JSON token expression above.
6. Add and enable a named ZAP user under the `be-authenticated` context, not under Default Context. Enter credentials directly in ZAP without screenshots.
7. If Authentication Tester is unavailable, start a traditional Spider from the context with that user. A processed seed list alone does not prove authentication; confirm ZAP recorded a successful authentication POST.
8. Select the context's **Forced User**, enable Forced User Mode temporarily, resend `GET /api/v1/accounts`, and require `200` without manually adding Authorization. Disable Forced User Mode after each manual verification.
9. Resend `GET /api/v1/transactions/form-options` under Forced User Mode and require `200` to confirm seeded account/category data. Do not share its response body.
10. Do not force authenticated OpenAPI re-import when its context dropdown exposes only a stale context name with no user. Keep the original operation tree and record the add-on/UI limitation.
11. Start **Active Scan** from `Context: be-authenticated`, select the named ZAP user, enable recurse, and use the recorded Medium/Medium policy. In ZAP 2.17.0 the Scope policy selector can appear disabled while the advanced **Policy** tab selects the effective named policy.
12. Wait for 100%, no task error, and a zero passive queue. Confirm authenticated messages include success responses and are not returning 401. Treat fuzz-generated 400/404 and OpenAPI placeholder paths as invalid request coverage.
13. Generate the required raw report scoped to `be-authenticated`. Prefer a template without requests/responses. A researcher may explicitly choose one with traffic only for disposable local data; keep it Git-ignored and mark it sensitive.
14. Record only confirmed valid direct operations in the sanitized receipt. Imported operations, processed Spider seeds, 400 validation responses, and placeholder object paths do not count as valid authenticated business-path coverage.

## FE authenticated prerequisite gate

Status: `not_implemented` until the researcher approves and forward-tests an exact browser authentication contract.

Confirm the FE context scope, browser/login method, logged-in and logged-out indicators, dedicated disposable user, runtime-only secret handling, browser storage behavior, session expiry/logout detection, and seeded objects. Do not reuse the BE procedure by assumption: browser local/session storage and authenticated client navigation require separate forward-testing.
