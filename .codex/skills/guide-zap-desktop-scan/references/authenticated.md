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
8. Select the context's **Forced User**, enable Forced User Mode temporarily, resend one generated Clicon authenticated endpoint recorded for the active run, and require its expected success status without manually adding Authorization. Disable Forced User Mode after each manual verification.
9. Resend one generated Clicon authenticated endpoint recorded for the active run under Forced User Mode and require its expected success status. Do not share its response body.
10. Do not force authenticated OpenAPI re-import when its context dropdown exposes only a stale context name with no user. Keep the original operation tree and record the add-on/UI limitation.
11. Start **Active Scan** from `Context: be-authenticated`, select the named ZAP user, enable recurse, and use the recorded Medium/Medium policy. In ZAP 2.17.0 the Scope policy selector can appear disabled while the advanced **Policy** tab selects the effective named policy.
12. Wait for 100%, no task error, and a zero passive queue. Confirm authenticated messages include success responses and are not returning 401. Treat fuzz-generated 400/404 and OpenAPI placeholder paths as invalid request coverage.
13. Generate the required raw report scoped to `be-authenticated`. Prefer a template without requests/responses. A researcher may explicitly choose one with traffic only for disposable local data; keep it Git-ignored and mark it sensitive.
14. Record only confirmed valid direct operations in the sanitized receipt. Imported operations, processed Spider seeds, 400 validation responses, and placeholder object paths do not count as valid authenticated business-path coverage.

## FE authenticated

Status: `operational with limitation`; forward-tested with ZAP Desktop 2.17.0 using an Edge browser launched by ZAP and a browser-managed Bearer JWT.

### Approval gate

Confirm `http://localhost:8080` as the local FE target, a dedicated disposable application user with seeded objects, runtime-only credentials, the running JWT lifetime, and whether Active Scan may also reach reverse-proxied `/api` paths. The ZAP 2.17.0 Active Scan URL filter did not reliably exclude `/api` during the forward test. If the researcher does not approve that overlap, complete authenticated manual discovery and Passive Scan only, and leave FE Active Scan blocked until a strict scanner exclusion is independently forward-tested.

The forward-tested browser contract is:

- Launch Edge from **Quick Start -> Manual Explore** at `http://localhost:8080/login` with HUD disabled.
- Include `http://localhost:8080.*` in context `fe-authenticated`.
- Login is performed manually in the ZAP-launched browser; credentials and tokens remain runtime-only.
- Record the actual Clicon token storage key and storage mechanism observed in the generated login flow for the active run; do not assume or hard-code a key from another product.
- A visible **Logout** control plus a protected `/api/v1` response with `200` confirms the logged-in browser state. A protected `401`, token removal, and navigation to `/login` with `Please log in again.` confirm logout or expiry handling.
- The FE keeps the application user only in React memory and does not restore it from an existing token after a full reload. Record this as a limitation when observed.
- Do not configure the FE context by copying BE JSON authentication or Header Based Session Management. The browser itself attaches the JWT to reverse-proxied `/api` requests.

### Forward-tested sequence

1. Start a distinct persistent ZAP session and launch Edge through **Manual Explore** at `http://localhost:8080/login` with HUD disabled.
2. Login with the approved disposable application user. Prefer disabling **Keep me signed in** so the token remains in `sessionStorage` for the browser session.
3. Open one authenticated Clicon page in scope and confirm its generated API request returns the expected success status with an Authorization header. Confirm only the header's presence; never capture or share its value.
4. Create `fe-authenticated` from the `http://localhost:8080` site and use the exact include regex above.
5. Manually visit the authenticated Clicon pages in scope for the active run, such as profile, addresses, wishlist, checkout, order history or order details. Wait for each page to load and record only valid `200` or `304` browser operations as authenticated coverage.
6. Do not claim an authenticated AJAX Spider: a new ZAP-managed browser does not inherit the existing Edge `localStorage` or `sessionStorage`, and this context has no ZAP user.
7. For Active Scan, use `Context: fe-authenticated`, no ZAP user, recurse enabled, and the approved Medium/Medium policy. In ZAP 2.17.0 select the effective named policy in the advanced **Policy** tab when the Scope selector is disabled.
8. Treat the advanced Active Scan **URL Inc/Exc Regex** fields as advisory in this version. The forward test observed active payloads reaching `/api`, `/api/auth`, and `/api/v1` despite an exclusion regex. Stop immediately unless the researcher explicitly approved this local disposable overlap.
9. Wait for Active Scan to reach 100%, Current Scans to reach zero, and the Passive Scan queue to reach zero. Do not count reverse-proxied API requests as distinct FE coverage when the BE authenticated track already covers them.
10. Logout in the proxied browser, request a protected page, and require token removal plus a protected `401` and navigation to `/login`. Record if expiry was not observed through the full configured JWT lifetime.
11. Generate the required raw report scoped to `fe-authenticated`, preferably with **Traditional HTML Report** and without requests/responses. Keep it Git-ignored.
12. Record browser-storage behavior, representative authenticated navigation, logout verification, API overlap, reload behavior, untested expiry, and missing ownership/BOLA coverage in the sanitized receipt.
