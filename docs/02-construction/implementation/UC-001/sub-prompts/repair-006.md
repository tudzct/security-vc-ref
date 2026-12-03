# Repair 006: cleanup failure visibility

- Run: RUN-UC001-001; category: security; trigger: security_review.
- Requirement: SR-UC-001-A10-04 / SEC-A10-04 (CWE-460).
- Evidence: scheduled cleanup suppresses rejected promises without recording failures.
- Fingerprint: `registration-cleanup-suppressed-error`.
- Source before: `sha256:258a880d62a66ad5af8a4a484e871e3aec36cba1fad13c594d32627d397a2ee2`.
- Requested model: gpt-6.1-terra high standard; effective telemetry unavailable.
- Start: 2026-12-02T23:24:13.622+07:00 / 1796228653623.

Record a fixed safe error if scheduled cleanup fails while preserving startup fail-closed behavior. Do not expose exception details or create tests.
