# UC-06 repair-001 — document stage security contract

Parent: docs/02-construction/coding-prompts/UC-06-security-coding-prompt.md (Approved)
Run: 100ms-uc06-20261028-01-r1
Category: security / trigger: security_review
Fingerprint: uc06-stage-security-contract-missing
Affected requirements: SR-UC-06-A06-01, SR-UC-06-A09-03
Before revision: sha256:c6b1b0f2dc0bf9b4231df36754eb78d58b5a80088d1c7119d7ed6ea285a1d881
Requested model: gpt-6.1-sol / high / standard; effective snapshot and tokens unavailable from runner.
Timing: system_timestamp_delta; start 2026-10-28T19:54:43.853+07:00 / 1793192083853.

Evidence: persisted first-pass audit identifies no UC-06 written contract for stage per-principal/global quotas, fresh CREATE/CANCEL constraints and the emitted stage events. Generic HttpExceptionFilter marks every session POST as join, including stage commands.

Root cause: stage security contract was omitted during generation. Add a compact source-side security JSON defining the existing implemented constraints/quotas and event vocabulary; classify stage rejection metadata accurately. Preserve token/payload redaction. Do not change quotas, authorization, API, schema, dependency or behavior. Do not create/run tests. Verify policy/source consistency and the affected backend build/lint only. Capture end timestamp after verification, append one repair record and preserve first_pass_security.
