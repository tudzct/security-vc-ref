# Bug-fixing sub-prompt: repair-001

## Run context

- UC: UC-012 — View Upcoming Invoices List; run: RUN-UC012-002.
- Parent: docs/02-construction/coding-prompts/UC-012-security-coding-prompt.md (Approved).
- Model: Sol Light / gpt-5.6-sol / low / standard. Effective runner tuple unavailable.
- Category / trigger: technical / compile.
- Fingerprint: docker-npm-ci-avast-ca-unable-to-verify-leaf-signature.
- Evidence: Both first-pass Docker builds failed in npm ci: Exit handler never called. A registry TLS probe reported UNABLE_TO_VERIFY_LEAF_SIGNATURE; public peer issuer is Avast Web/Mail Shield Root, already present in Windows trusted roots..
- Affected requirements: Permitted build/runtime/UI completion gate.
- Before revision: sha256:903444e8aca104658049e97830ce51837e8f1924e73b59b64bd53a93a89d7c53.
- Timing: system_timestamp_delta; start 2026-10-10T12:44:11.650+07:00 / 1791611051650.

## Objective

Supply the existing Windows-trusted public Avast CA to npm only during Docker dependency installation through an optional BuildKit secret. Retain npm TLS verification and lockfile integrity checks. Rebuild both images; no dependency or application behavior changes.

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
