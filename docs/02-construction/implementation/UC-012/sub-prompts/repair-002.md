# Bug-fixing sub-prompt: repair-002

## Run context

- UC: UC-012 — View Upcoming Invoices List; run: RUN-UC012-002.
- Parent: docs/02-construction/coding-prompts/UC-012-security-coding-prompt.md (Approved).
- Model: Sol Light / gpt-5.6-sol / low / standard. Effective runner tuple unavailable.
- Category / trigger: technical / runtime.
- Fingerprint: nest-billsmodule-jwtauthguard-dependencies-not-exported.
- Evidence: Current rebuilt backend failed startup: Nest cannot resolve JwtService for JwtAuthGuard in BillsModule. AuthModule exports the guard but not its JwtModule/UserRepository provider modules..
- Affected requirements: Permitted build/runtime/UI completion gate.
- Before revision: sha256:1e2cf6ca6299b197969d1a3c354c7119190815a02179760fcd69eef027d50c97.
- Timing: system_timestamp_delta; start 2026-10-10T12:47:03.329+07:00 / 1791611223329.

## Objective

Export the already configured JwtModule and TypeOrmModule from AuthModule so Nest can instantiate the protected Bills controller guard in its consumer module. Preserve all token, ownership and schema behavior. Rebuild and verify backend startup and service health.

## Mandatory boundaries

Inspect the root cause and make only the coherent correction for this fingerprint.
Preserve approved UC behavior, schema, authorization, ownership, response envelope,
frozen Prompt E, immutable UC and first-pass audit. Do not introduce features,
dependencies, tests or test cases. Do not weaken security controls. Unrelated
errors require another repair ID. Stop for any material unapproved decision.

## Required completion

Rerun the exposing non-test check and minimal downstream evidence, capture the
dedicated end timestamp, and append model, revisions, changed files, duration,
evidence and resolved/unresolved status to the canonical run JSON. Preserve every
first-pass row unchanged. Count this invocation toward the upper bound of ten.
