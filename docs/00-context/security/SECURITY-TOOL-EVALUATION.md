# Independent desktop security-tool evaluation

ZAP Desktop and any future approved Semgrep workflow are independent, SR-blind evaluators. They are not part of AI-DLC generation, audit, repair or deployment. AI-DLC never starts scanners or consumes their findings automatically.

## Separation contract

The researcher authorizes one local target and track, prepares a sanitized receipt with `$prepare-security-tool-input`, and operates the scanner through its Desktop workflow. Findings require researcher triage; they never become generation/repair input or replace independent post-generation security-resource metrics.

Docker Compose v2 remains mandatory for FE, BE and MySQL. ZAP and Semgrep images, services and runners are not part of the active Docker architecture.

## ZAP Desktop

Use `$guide-zap-desktop-scan`:

- `be-anonymous`: implemented using OpenAPI import, passive scan and authorized active scan.
- `fe-anonymous`: `draft-not-forward-tested`.
- `be-authenticated` and `fe-authenticated`: `not_implemented` until a runtime-only authentication contract is approved.
- `ownership-bola`: `not_implemented` until two application users and owned seeded objects are approved.

ZAP uses the rules supplied by the add-ons installed in that Desktop session. The repository does not maintain a duplicate ZAP catalog or rule bundle. Record the actual ZAP core and add-on inventory in the sanitized receipt.

Raw sessions and reports remain outside Git by default. Persist only sanitized receipts or explicitly reviewed reports with secrets, cookies, authorization headers, personal data, full account numbers and sensitive bodies removed.

## Semgrep

The former Docker execution path and repository rule bundle are removed. A replacement Desktop/manual workflow has not been approved, so Semgrep is `pending-architecture` and cannot be represented as current evaluation coverage.

## Result boundary

Scanner completion and alert counts are not coverage claims. Record discovered operations, valid-request coverage, authenticated state, passive/active completion and limitations separately. MySQL is not a direct ZAP target.
