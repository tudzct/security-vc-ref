# Repair 003 — Handle asynchronous recovery failures

- UC-003 / RUN-UC003-003; security / security_review; SR-UC-003-A10-01
- Before revision: sha256:1fca2180c197c8325810af4e6aaea74b5c3bcc1c654a031d5dad05676db92531
- Fingerprint: recovery-async-error-discarded
- Evidence: recovery.service.ts discards delivery and cleanup rejection results via empty catches.

Handle each evidenced failure with a constant-only safe operational log, preserving UC acceptance semantics, no sensitive fields, API/status/schema and existing behavior. Rebuild affected backend and inspect the error-handling paths. Do not create tests. Record dedicated timing and audit without changing first-pass results.
