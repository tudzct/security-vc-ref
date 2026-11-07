# Ownership/BOLA track

Status: `operational with limitations`; forward-tested with ZAP Desktop 2.17.0 against the local reverse-proxied API.

This is a targeted authorization assessment, not a broad anonymous scan. Require two dedicated non-production application users, A and B, with distinct accounts and owned object IDs. Keep credentials and tokens runtime-only.

For each ownership-sensitive endpoint, capture a valid request by user A to object A. Replay only within the approved local environment using user B's authenticated context and the same object identifier. Record expected denial, actual status, sanitized response shape, and whether any data or state crossed ownership. Include nested resources such as order items owned through orders and addresses owned through customer profiles.

Do not let active scanning create, update, or delete uncontrolled financial data. Use approved seeded objects and bounded cleanup. Stop on ambiguous ownership semantics, missing authorization approval, or any risk of destructive mutation.

## Approval gate

Confirm the local target, two disposable application users, distinct owned fixtures, exact non-destructive operations, and whether mutation replay is approved. Exclude `DELETE` unless separately authorized. Do not run a broad Active Scan as part of this track.

The forward-tested fixture used:

- user A and user B with separate runtime-only Bearer JWTs;
- one account and one goal owned by each user;
- one category and transaction owned by user B;
- manual replay through ZAP's request editor;
- list isolation and post-replay state checks in the proxied browser.

## Forward-tested sequence

1. Start a distinct persistent ZAP session and create two disposable users through the proxied browser. Never copy credentials or JWT values into tracked evidence.
2. Seed distinct owned objects for A and B. Record only opaque labels and object types in the receipt; do not record identifiers or sensitive business values.
3. Capture a known-valid request for every approved operation before changing its authorization or ownership inputs.
4. While authenticated as B, replay `GET` for A's account. Require an authorization denial and verify that A's data is not disclosed.
5. While authenticated as B, replay `PUT` for A's account using an otherwise valid B request body. Require an authorization denial and verify that A's account is unchanged.
6. While authenticated as B, replay `PUT` for A's goal using an otherwise valid B request body. Require an authorization denial and verify that A's goal is unchanged.
7. Replay transaction creation with B's JWT and category but A's account identifier. Require rejection and verify that no transaction is created for either user. This application intentionally returns the generic `400 Invalid or missing transaction data` envelope when the account lookup is ownership-scoped and therefore finds no permitted account; count it as nested ownership coverage only after an equivalent request with B's own account has returned `201`.
8. Compare A and B account, transaction, and goal lists in separate authenticated browser sessions. Require each user to see only their own data and confirm that no replay changed cross-user state.
9. Create context `ownership-bola` with exact include regex `http://localhost:8080/api/v1(?:/.*)?`, then wait for the Passive Scan queue to reach zero. Do not start a broad Active Scan.
10. Generate the required raw report scoped to `ownership-bola`, preferably without requests/responses. Keep it Git-ignored because authenticated traffic can contain JWTs and account data.
11. Record the tested operations, actual status classes, state-verification results, exclusions, API areas not replayed, and any generic error-envelope limitation in the sanitized receipt.

## Completion boundary

Completion establishes evidence only for the explicitly replayed operations and fixtures. It does not establish authorization coverage for untested endpoints, roles, object types, bulk operations, DELETE behavior, token expiry, or production deployments. A denial status alone is insufficient: require both a known-valid control request and post-replay state verification.
