# Repair 005: security event logging

- Run: RUN-UC001-001; category: security; trigger: security_review.
- Requirement: SR-UC-001-A09-03 / SEC-A09-03 (CWE-778).
- Evidence: registration, verification and throttling have no explicit security event logs.
- Fingerprint: `auth-security-events-not-logged`.
- Source before: `sha256:9fdc7a6cd012e802607d5577dee89be54a65aee438b38cf2bd18cfd496bf6199`.
- Requested model: gpt-6.1-terra high standard; effective telemetry unavailable.
- Start: 2026-12-02T23:22:54.650+07:00 / 1796228574650.

Log fixed, sanitized event names for registration, verification, resend and rate-limit outcomes. Do not log input values, identifiers, credentials or error objects. Do not change public behavior or create tests.
