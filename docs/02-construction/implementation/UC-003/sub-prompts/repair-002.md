# Repair 002 — Record recovery security events

- Run: UC-003 / RUN-UC003-003
- Category / trigger: security / security_review
- Requirement: SR-UC-003-A09-03 (CWE-778)
- Before revision: sha256:f0f8701a568c0b2545256496b4a7046c60661b105f71c6634b7a226d7e0bef3a
- Evidence: recovery controller and service contain no logging for recovery admissions, reset success, failures or throttling.
- Fingerprint: missing-recovery-security-event-logging

Add minimal constant-only structured recovery event logging for request and reset outcomes and rate-limit rejection. Never log email, code, URL, password, IP or request payload. Preserve UC status, messages, public behavior and schema. Rebuild affected image and inspect evidence; do not create tests. Append dedicated timing and audit while preserving the first-pass snapshot.
