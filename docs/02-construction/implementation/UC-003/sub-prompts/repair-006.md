# Repair 006 — Return 415 before DTO validation

- UC-003 / RUN-UC003-003; flow / flow_review
- Before revision: sha256:ae9dc1ef61074954130fb98bcda6c31fe264b0eaedfb111e5474146cb0b8ee53
- Fingerprint: recovery-media-type-validation-order
- Evidence: bounded runtime requests with Content-Type text/plain to both recovery endpoints return 400, while UC-003 requires 415 UNSUPPORTED_MEDIA_TYPE and its safe message.

Enforce the existing media-type check before DTO validation for both recovery endpoints, retaining the global filter and all UC statuses and validation. Do not change schema or add endpoints. Rebuild and repeat only the affected bounded smoke checks; do not create tests. Append dedicated timing and audit.
