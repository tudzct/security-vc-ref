# Repair 004: apply request limits before DTO validation

- Run: RUN-UC001-001; category: security; trigger: security_review.
- Requirement: SR-UC-001-A06-05 / SEC-A06-05 (CWE-602).
- Evidence: service-level rate limiting executes after Nest validation, so malformed requests bypass IP limits.
- Fingerprint: `auth-invalid-body-bypasses-server-rate-limit`.
- Source before: `sha256:b4f59fbd33c34c863a45be8c26826da73de41d1f6d44708081b2cc7f50aa2b34`.
- Requested model: gpt-6.1-terra high standard; effective telemetry unavailable.
- Start: 2026-12-02T23:21:16.996+07:00 / 1796228476996.

Apply the same persistent per-IP and parseable per-email/registration-ID limits before DTO validation. Preserve atomic admission and existing API contracts. No tests or unrelated changes.
