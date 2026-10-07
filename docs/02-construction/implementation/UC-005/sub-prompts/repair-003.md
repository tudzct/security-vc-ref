# Bug-fixing Sub-prompt: repair-003

## Run context

- UC: UC-005 — View list of bank accounts
- Run: RUN-UC005-001
- Parent: docs/02-construction/coding-prompts/UC-005-security-coding-prompt.md (Approved)
- Category / trigger: security / security_review
- Requested model: gpt-5.6-sol, low, standard (Sol Light)
- Effective model/snapshot/effort and tokens: unavailable from desktop runner telemetry; do not infer.
- Evidence: Nginx serves the browser over HTTP and Compose publishes the NestJS backend directly over loopback HTTP.
- Fingerprint: SEC-A04-04/credential-transport/plain-http-publication
- Source before: sha256:c026257800006f784704979863a157b7340bc763367733bcea0cb11f89177a76
- Timing: system_timestamp_delta
- Automatic start: 2026-10-07T10:57:25.336+07:00 / 1791345445336
- Direct SR repair objective: SR-UC-005-A04-04

## Objective and root cause

The current Compose boundary exposes authentication and authenticated account traffic over plaintext loopback HTTP. Add an approved, trusted localhost TLS endpoint at Nginx, proxy API and Swagger through it, and remove the backend host-port publication.

## Mandatory boundaries

Generate only a short-lived local CA and localhost leaf certificate. Keep all private key material under ignored `finalsource/.local-tls`, mount it read-only, and never copy keys into images, logs, prompts or audit artifacts. Add only the CA certificate to the Windows CurrentUser trusted root store. Preserve API paths, envelopes, application behavior and database schema. Do not create or run tests or test cases.

## Required completion

Run the smallest relevant TypeScript/lint/build checks, validate Compose, rebuild the current UC5 stack, and verify trusted HTTPS for UI/API, HTTP refusal, unauthenticated and invalid-token 401 behavior, authenticated account listing, no-store, owner isolation, safe 500 behavior and removal of the backend host port. Capture the end timestamp after these checks; append one security repair record, update only the current assessment for SR-UC-005-A04-04, preserve `first_pass_security`, then recalculate and check canonical metrics.
