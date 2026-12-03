# Repair 002: sensitive page cache policy

- Run: RUN-UC001-001; category: security; trigger: security_review.
- Requirement: SR-UC-001-A06-03 / SEC-A06-03 (CWE-525).
- Evidence: `finalsource/fe/nginx.conf` serves registration and verification HTML without a no-store cache policy.
- Fingerprint: `sensitive-auth-pages-missing-no-store`.
- Source before: `sha256:64f6bbd8901af18c12e0cdf22e65eb172aef41c8fa5d6896620e0f97a`.
- Requested model: gpt-6.1-terra, high, standard; effective telemetry unavailable.
- Start: 2026-12-02T23:18:25.606+07:00 / 1796228305606.

Set a no-store response policy on SPA HTML routes carrying the registration and verification forms; retain static asset caching. Do not change APIs or create tests.
