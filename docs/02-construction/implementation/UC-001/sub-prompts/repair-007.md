# Repair 007: check remaining state mutation results

- Run: RUN-UC001-001; category: security; trigger: security_review.
- Requirement: SR-UC-001-A10-01 / SEC-A10-01 (CWE-252).
- Evidence: invalidation, mismatch, consumption and resend state updates ignore affected row counts.
- Fingerprint: `auth-state-update-unchecked-results`.
- Source before: `sha256:102d6fc484e07bd716b1aa2f86f5fe0212bd91ab657a4e59d731f83a52610f05`.
- Requested model: gpt-6.1-terra high standard; effective telemetry unavailable.
- Start: 2026-12-02T23:25:36.894+07:00 / 1796228736894.

Check the row count for state updates expected to affect one row; fail safely on mismatch. Preserve existing transaction boundaries and API contracts. No tests.
