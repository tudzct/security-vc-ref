# Repair 001 — Redact recovery credential from access logging

- Run: UC-003 / RUN-UC003-003
- Category / trigger: security / security_review
- Frozen requirement: SR-UC-003-A09-02 (CWE-532)
- Before revision: sha256:cbf06dcaec892ec0391ae45e86d8d4ef4819b2b781df8dd286d541616ed707b4
- Evidence: current-source frontend image `nginx -T` shows `access_log /var/log/nginx/access.log main` and the main format includes `$request`; the approved recovery link carries its code in the query string.
- Fingerprint: nginx-default-request-access-log-includes-recovery-code

Prevent the recovery credential and arbitrary query strings from entering frontend access logs, without changing the approved URL, API, UI, database, other behavior or security controls. Make the smallest configuration correction. Rebuild the affected image and verify its effective Nginx log configuration. Do not run tests or test cases. Record a dedicated timestamp pair and append the repair audit without changing the first-pass assessment.
