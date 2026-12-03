# Repair 003: check delivery-finalization result

- Run: RUN-UC001-001; category: security; trigger: security_review.
- Requirement: SR-UC-001-A10-01 / SEC-A10-01 (CWE-252).
- Evidence: `AuthService.deliver` ignores the affected row count from the guarded state update.
- Fingerprint: `delivery-finalization-unchecked-update-result`.
- Source before: `sha256:72554a4a6ae3eeabe639aa062f9a00545a83d56792633299b8e3e92b6a125e3b`.
- Requested model: gpt-6.1-terra high standard; effective telemetry unavailable.
- Start: 2026-12-02T23:19:35.128+07:00 / 1796228375129.

Check that the guarded update changes exactly one row and return the existing safe delivery error if it does not. Do not change the public API or generate tests.
